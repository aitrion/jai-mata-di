import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";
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
	const filter: any = {};

	if (search) {
		const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
		filter.$or = [
			{ name: { $regex: terms.join("|"), $options: "i" } },
			{ brand: { $regex: terms.join("|"), $options: "i" } },
			{ manufacturer: { $regex: terms.join("|"), $options: "i" } },
		];
	}

	if (category) {
		filter.categories = { $in: [new RegExp(category, "i")] };
	}

	if (manufacturer) {
		filter.manufacturer = { $regex: manufacturer, $options: "i" };
	}

	if (typeof min_order_qty === "number") {
		filter.min_order_qty = { $gte: min_order_qty };
	}

	// Build sort
	let sortOption: any = {};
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

	const updateDoc: any = {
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

