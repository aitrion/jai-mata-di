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

/** The shop that belongs to a customer's login. */
export async function getShopByUserId(userId: string): Promise<Shop | null> {
	const db = await getDb();
	const doc = await db.collection<ShopDocument>("shops").findOne({ userId });
	return doc ? shopFromDoc(doc) : null;
}

/** A customer's shop; a login without one (registration normally creates it) gets one from its account details. */
export async function getOrCreateShopForUser(user: { id: string; email: string; name?: string; phone?: string }): Promise<Shop> {
	return (
		(await getShopByUserId(user.id)) ??
		(await createShop({ name: user.name || user.email, owner_name: user.name || "", phone: user.phone || "", address: "", userId: user.id, email: user.email }))
	);
}

/** Last 10 digits, so "+91 87898 53926", "087898-53926" and "8789853926" all match. */
export const phoneKey = (phone: string) => String(phone ?? "").replace(/\D/g, "").slice(-10);

/**
 * The shop with this phone number, only when exactly one shop has it (used to link a bill
 * typed in by hand to the customer's account). Null when none or several match.
 */
export async function findShopIdByPhone(phone: string): Promise<string | null> {
	const key = phoneKey(phone);
	if (key.length !== 10) return null;
	const db = await getDb();
	const shops = await db.collection<ShopDocument>("shops").find({}, { projection: { phone: 1 } }).toArray();
	const matches = shops.filter((s) => phoneKey(s.phone) === key);
	return matches.length === 1 ? matches[0]._id!.toString() : null;
}

/**
 * Which shop a bill belongs to: the shop picked on the bill page if it exists,
 * otherwise the one shop whose phone matches the bill's phone, otherwise none.
 */
export async function resolveBillShopId(picked: unknown, customerPhone: string): Promise<string | null> {
	if (typeof picked === "string" && picked && (await getShopById(picked))) return picked;
	return findShopIdByPhone(customerPhone);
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

