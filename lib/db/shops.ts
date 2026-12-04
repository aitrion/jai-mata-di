import { ObjectId, type Document } from "mongodb";
import { getDb } from "./mongodb";
import { anyTermPattern } from "../utils/regex";
import { Shop, PaginatedResponse } from "../types";

interface ShopDocument extends Omit<Shop, "id"> {
	_id?: ObjectId;
}

function shopFromDoc(doc: ShopDocument): Shop {
	const { _id, ...rest } = doc;
	return {
		...rest,
		id: _id?.toString() || "",
	};
}

export type ShopQuery = {
	page?: number;
	pageSize?: number;
	search?: string;
};

export async function listShops(query?: ShopQuery): Promise<PaginatedResponse<Shop>> {
	const db = await getDb();
	const collection = db.collection<ShopDocument>("shops");

	const {
		page = 1,
		pageSize = 20,
		search,
	} = query || {};

	// Build filter
	const filter: Document = {};
	if (search) {
		const pattern = anyTermPattern(search);
		filter.$or = [
			{ name: { $regex: pattern, $options: "i" } },
			{ owner_name: { $regex: pattern, $options: "i" } },
			{ phone: { $regex: pattern, $options: "i" } },
			{ address: { $regex: pattern, $options: "i" } },
		];
	}

	// Get total count
	const totalCount = await collection.countDocuments(filter);

	// Calculate pagination
	const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
	const currentPage = Math.min(Math.max(1, page), totalPages);
	const skip = (currentPage - 1) * pageSize;

	// Fetch shops
	const cursor = collection.find(filter).sort({ name: 1 }).skip(skip).limit(pageSize);
	const docs = await cursor.toArray();

	return {
		items: docs.map(shopFromDoc),
		totalCount,
		page: currentPage,
		pageSize,
		totalPages,
	};
}

// Keep backward compatibility
export async function listAllShops(): Promise<Shop[]> {
	const db = await getDb();
	const collection = db.collection<ShopDocument>("shops");
	const docs = await collection.find({}).sort({ name: 1 }).toArray();
	return docs.map(shopFromDoc);
}

export async function getShopById(id: string): Promise<Shop | null> {
	const db = await getDb();
	const collection = db.collection<ShopDocument>("shops");

	if (!ObjectId.isValid(id)) {
		return null;
	}

	const doc = await collection.findOne({ _id: new ObjectId(id) });
	return doc ? shopFromDoc(doc) : null;
}

export async function createShop(shop: Omit<Shop, "id" | "joinedAt">): Promise<Shop> {
	const db = await getDb();
	const collection = db.collection<ShopDocument>("shops");

	const newShop: ShopDocument = {
		...shop,
		userId: shop.userId,
		email: shop.email,
		joinedAt: new Date().toISOString(),
	};

	const result = await collection.insertOne(newShop);
	return shopFromDoc({ ...newShop, _id: result.insertedId });
}

export async function updateShop(id: string, updates: Partial<Omit<Shop, "id" | "joinedAt">>): Promise<Shop | null> {
	const db = await getDb();
	const collection = db.collection<ShopDocument>("shops");

	if (!ObjectId.isValid(id)) {
		return null;
	}

	const result = await collection.findOneAndUpdate(
		{ _id: new ObjectId(id) },
		{ $set: { ...updates, updatedAt: new Date().toISOString() } },
		{ returnDocument: "after" }
	);

	return result ? shopFromDoc(result) : null;
}

export async function deleteShop(id: string): Promise<boolean> {
	const db = await getDb();
	const collection = db.collection<ShopDocument>("shops");

	if (!ObjectId.isValid(id)) {
		return false;
	}

	const result = await collection.deleteOne({ _id: new ObjectId(id) });
	return result.deletedCount > 0;
}

