import { ObjectId, type Document, type Sort } from "mongodb";
import { getDb } from "./mongodb";
import { anyTermPattern, escapeRegex } from "../utils/regex";
import { Product, PaginatedResponse } from "../types";

export type ProductQuery = {
	page?: number;
	pageSize?: number;
	search?: string;
	category?: string;
	manufacturer?: string;
	min_order_qty?: number;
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

	// Get total count
	const totalCount = await collection.countDocuments(filter);

	// Calculate pagination
	const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
	const currentPage = Math.min(Math.max(1, page), totalPages);
	const skip = (currentPage - 1) * pageSize;

	// Fetch products
	const cursor = collection.find(filter).sort(sortOption).skip(skip).limit(pageSize);
	const docs = await cursor.toArray();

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

	const updateDoc: Document = {
		...updates,
		updatedAt: new Date().toISOString(),
	};

	const result = await collection.findOneAndUpdate(
		{ _id: new ObjectId(id) },
		{ $set: updateDoc },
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

/** Name, pack, HSN and MRP of each given product id, e.g. to turn an order into a bill. */
export async function getBillingInfo(ids: string[]): Promise<Map<string, { label: string; hsnCode: string; mrp?: number; stock?: number }>> {
	const objectIds = [...new Set(ids)].filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
	if (objectIds.length === 0) return new Map();
	const db = await getDb();
	const docs = await db
		.collection<ProductDocument>("products")
		.find({ _id: { $in: objectIds } }, { projection: { name: 1, pack_size: 1, hsn_code: 1, mrp: 1, stock: 1 } })
		.toArray();
	return new Map(
		docs.map((d) => [
			d._id!.toString(),
			{
				label: d.pack_size?.trim() ? `${d.name} (${d.pack_size.trim()})` : d.name,
				hsnCode: d.hsn_code?.trim() || "N/A",
				mrp: Number(d.mrp) > 0 ? Number(d.mrp) : undefined,
				stock: d.stock,
			},
		]),
	);
}
