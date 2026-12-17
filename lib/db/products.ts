import { ObjectId, type AnyBulkWriteOperation, type ClientSession, type Document, type Sort } from "mongodb";
import { getDb } from "./mongodb";
import { anyTermPattern, escapeRegex } from "../utils/regex";
import { Product, PaginatedResponse } from "../types";
import { LOW_STOCK_LIMIT, type StockFilter } from "../stock";
import { findPage } from "./paginate";
import { toExpiryMonth } from "../billing";

export type ProductQuery = {
	page?: number;
	pageSize?: number;
	search?: string;
	category?: string;
	manufacturer?: string;
	min_order_qty?: number;
	/** Only low-stock or out-of-stock products (Inventory). */
	stock?: StockFilter;
	sort?: "relevance" | "price_asc" | "price_desc" | "newest";
};

interface ProductDocument extends Omit<Product, "id"> {
	_id?: ObjectId;
}

function productFromDoc(doc: ProductDocument): Product {
	const { _id, ...rest } = doc;
	return {
		...rest,
		id: _id?.toString() || "",
	};
}

export async function listProducts(query: ProductQuery): Promise<PaginatedResponse<Product>> {
	const db = await getDb();
	const collection = db.collection<ProductDocument>("products");

	const {
		page = 1,
		pageSize = 12,
		search,
		category,
		manufacturer,
		min_order_qty,
		stock,
		sort = "relevance",
	} = query;

	// Build filter
	const filter: Document = {};

	if (search) {
		const pattern = anyTermPattern(search);
		filter.$or = [
			{ name: { $regex: pattern, $options: "i" } },
			{ brand: { $regex: pattern, $options: "i" } },
			{ manufacturer: { $regex: pattern, $options: "i" } },
		];
	}

	if (category) {
		// Whole-name match (case-insensitive), so "Pharma" doesn't also pick up "Pharmacy".
		filter.categories = { $regex: `^\\s*${escapeRegex(category.trim())}\\s*$`, $options: "i" };
	}

	if (manufacturer) {
		filter.manufacturer = { $regex: escapeRegex(manufacturer), $options: "i" };
	}

	if (typeof min_order_qty === "number") {
		filter.min_order_qty = { $gte: min_order_qty };
	}

	if (stock === "out") {
		// { stock: null } also matches products with no stock field.
		filter.$and = [...(filter.$and ?? []), { $or: [{ stock: { $lte: 0 } }, { stock: null }] }];
	} else if (stock === "low") {
		filter.stock = { $gt: 0, $lt: LOW_STOCK_LIMIT };
	}

	// Build sort
	let sortOption: Sort = {};
	switch (sort) {
		case "price_asc":
			sortOption = { wholesale_price: 1 };
			break;
		case "price_desc":
			sortOption = { wholesale_price: -1 };
			break;
		case "newest":
			sortOption = { createdAt: -1 };
			break;
		default:
			sortOption = { name: 1 };
	}

	// Count and fetch the page together: one round trip to the database instead of two.
	const { totalCount, totalPages, currentPage, docs } = await findPage(collection, filter, sortOption, page, pageSize);

	return {
		items: docs.map(productFromDoc),
		totalCount,
		page: currentPage,
		pageSize,
		totalPages,
	};
}

export async function getProductById(id: string): Promise<Product | null> {
	const db = await getDb();
	const collection = db.collection<ProductDocument>("products");

	if (!ObjectId.isValid(id)) {
		return null;
	}

	const doc = await collection.findOne({ _id: new ObjectId(id) });
	return doc ? productFromDoc(doc) : null;
}

/**
 * A product already using this name, ignoring upper/lower case and extra spaces
 * ("Cufriv-BR 100ml" matches "cufriv-br  100ml"). `excludeId` skips the product being edited.
 */
export async function findProductByName(name: string, excludeId?: string): Promise<Pick<Product, "id" | "name"> | null> {
	const words = name.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return null;
	const db = await getDb();
	const filter: Document = { name: { $regex: `^\\s*${words.map(escapeRegex).join("\\s+")}\\s*$`, $options: "i" } };
	if (excludeId && ObjectId.isValid(excludeId)) filter._id = { $ne: new ObjectId(excludeId) };
	const doc = await db.collection<ProductDocument>("products").findOne(filter, { projection: { name: 1 } });
	return doc ? { id: doc._id.toString(), name: doc.name } : null;
}

/** Message shown when a product with the same name is already in the catalogue. */
export const duplicateNameError = (name: string) => `"${name}" is already in your products. Edit that product instead of adding it again.`;

export async function createProduct(product: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<Product> {
	const db = await getDb();
	const collection = db.collection<ProductDocument>("products");

	const now = new Date().toISOString();
	const newProduct: ProductDocument = {
		...product,
		createdAt: now,
		updatedAt: now,
	};

	const result = await collection.insertOne(newProduct);
	return productFromDoc({ ...newProduct, _id: result.insertedId });
}

export async function updateProduct(id: string, updates: Partial<Omit<Product, "id" | "createdAt">>): Promise<Product | null> {
	const db = await getDb();
	const collection = db.collection<ProductDocument>("products");

	if (!ObjectId.isValid(id)) {
		return null;
	}

	// A field set to undefined (e.g. a cleared expiry date) is removed, not stored as null.
	const updateDoc: Document = { updatedAt: new Date().toISOString() };
	const unset: Document = {};
	for (const [key, value] of Object.entries(updates)) {
		if (value === undefined) unset[key] = "";
		else updateDoc[key] = value;
	}

	const result = await collection.findOneAndUpdate(
		{ _id: new ObjectId(id) },
		Object.keys(unset).length ? { $set: updateDoc, $unset: unset } : { $set: updateDoc },
		{ returnDocument: "after" }
	);

	return result ? productFromDoc(result) : null;
}

export async function deleteProduct(id: string): Promise<boolean> {
	const db = await getDb();
	const collection = db.collection<ProductDocument>("products");

	if (!ObjectId.isValid(id)) {
		return false;
	}

	const result = await collection.deleteOne({ _id: new ObjectId(id) });
	return result.deletedCount > 0;
}


/** Current MRP of each given product id (products without an MRP, or unknown ids, are left out). */
export async function getMrpByIds(ids: string[]): Promise<Map<string, number>> {
	const objectIds = [...new Set(ids)].filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
	if (objectIds.length === 0) return new Map();
	const db = await getDb();
	const docs = await db
		.collection<ProductDocument>("products")
		.find({ _id: { $in: objectIds } }, { projection: { mrp: 1 } })
		.toArray();
	return new Map(docs.filter((d) => Number(d.mrp) > 0).map((d) => [d._id!.toString(), Number(d.mrp)]));
}

/** "Name (pack)" for each given product id, e.g. to show order lines. Unknown ids are left out. */
export async function getProductLabels(ids: string[]): Promise<Map<string, string>> {
	const objectIds = [...new Set(ids)].filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
	if (objectIds.length === 0) return new Map();
	const db = await getDb();
	const docs = await db
		.collection<ProductDocument>("products")
		.find({ _id: { $in: objectIds } }, { projection: { name: 1, pack_size: 1 } })
		.toArray();
	return new Map(docs.map((d) => [d._id!.toString(), d.pack_size?.trim() ? `${d.name} (${d.pack_size.trim()})` : d.name]));
}

/** How many products carry each category, e.g. [{ name: "Pharma", count: 12 }], biggest first. */
export async function getCategoryCounts(): Promise<{ name: string; count: number }[]> {
	const db = await getDb();
	const rows = await db
		.collection<ProductDocument>("products")
		.aggregate<{ _id: string; count: number }>([
			{ $unwind: "$categories" },
			{ $project: { c: { $trim: { input: { $toString: "$categories" } } } } },
			{ $match: { c: { $ne: "" } } },
			{ $group: { _id: { $toLower: "$c" }, name: { $first: "$c" }, count: { $sum: 1 } } },
			{ $project: { _id: "$name", count: 1 } },
		])
		.toArray();
	return rows.map((r) => ({ name: r._id, count: r.count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Name, pack, HSN, batch, expiry and MRP of each given product id, e.g. to turn an order into a bill. */
export async function getBillingInfo(ids: string[]): Promise<Map<string, { label: string; hsnCode: string; batchNo?: string; expiry?: string; mrp?: number; stock?: number }>> {
	const objectIds = [...new Set(ids)].filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
	if (objectIds.length === 0) return new Map();
	const db = await getDb();
	const docs = await db
		.collection<ProductDocument>("products")
		.find({ _id: { $in: objectIds } }, { projection: { name: 1, pack_size: 1, hsn_code: 1, batch_no: 1, expiry_date: 1, mrp: 1, stock: 1 } })
		.toArray();
	return new Map(
		docs.map((d) => [
			d._id!.toString(),
			{
				label: d.pack_size?.trim() ? `${d.name} (${d.pack_size.trim()})` : d.name,
				hsnCode: d.hsn_code?.trim() || "N/A",
				batchNo: d.batch_no?.trim() || undefined,
				expiry: toExpiryMonth(d.expiry_date) || undefined,
				mrp: Number(d.mrp) > 0 ? Number(d.mrp) : undefined,
				stock: d.stock,
			},
		]),
	);
}

/**
 * Changes stock by the given amount per product id: negative takes units off (a bill was saved),
 * positive puts them back (a bill was deleted or its quantity lowered). Stock never goes below 0,
 * since a bill may sell more than the system shows in stock. Unknown ids are skipped.
 */
export async function adjustStock(changes: Map<string, number>, session?: ClientSession): Promise<void> {
	const now = new Date().toISOString();
	const ops: AnyBulkWriteOperation<ProductDocument>[] = [];
	for (const [id, change] of changes) {
		const delta = Math.round(change);
		if (!delta || !ObjectId.isValid(id)) continue;
		ops.push({
			updateOne: {
				filter: { _id: new ObjectId(id) },
				update: [{ $set: { stock: { $max: [0, { $add: [{ $ifNull: ["$stock", 0] }, delta] }] }, updatedAt: now } }],
			},
		});
	}
	if (ops.length === 0) return;
	const db = await getDb();
	await db.collection<ProductDocument>("products").bulkWrite(ops, { session, ordered: false });
}

export type StockStats = { products: number; low: number; out: number; value: number };

/**
 * Counts for the Inventory cards, worked out in the database: total products, low stock, out of
 * stock, and stock value at wholesale price. (Before, the page downloaded every product, photos
 * included, to count them in the browser.)
 */
export async function getStockStats(): Promise<StockStats> {
	const db = await getDb();
	const stock = { $ifNull: ["$stock", 0] };
	const [row] = await db
		.collection<ProductDocument>("products")
		.aggregate<StockStats>([
			{
				$group: {
					_id: null,
					products: { $sum: 1 },
					low: { $sum: { $cond: [{ $and: [{ $gt: [stock, 0] }, { $lt: [stock, LOW_STOCK_LIMIT] }] }, 1, 0] } },
					out: { $sum: { $cond: [{ $lte: [stock, 0] }, 1, 0] } },
					value: { $sum: { $multiply: [stock, { $ifNull: ["$wholesale_price", 0] }] } },
				},
			},
			{ $project: { _id: 0, products: 1, low: 1, out: 1, value: { $round: ["$value", 2] } } },
		])
		.toArray();
	return row ?? { products: 0, low: 0, out: 0, value: 0 };
}
