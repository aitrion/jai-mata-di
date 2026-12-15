import { ObjectId, type Document } from "mongodb";
import { getDb } from "./mongodb";
import { Order, OrderItem, PaginatedResponse } from "../types";
import { anyTermPattern, escapeRegex } from "../utils/regex";

interface OrderDocument extends Omit<Order, "id"> {
	_id?: ObjectId;
}

function orderFromDoc(doc: OrderDocument): Order {
	const { _id, ...rest } = doc;
	return {
		...rest,
		id: _id?.toString() || "",
	};
}

export type OrderQuery = {
	page?: number;
	pageSize?: number;
	status?: Order["status"];
	shopId?: string;
	/** Order number (e.g. "CCE681" or "#cce681") or the shop's name, owner or phone. */
	search?: string;
};

export async function listOrders(query?: OrderQuery): Promise<PaginatedResponse<Order>> {
	const db = await getDb();
	const collection = db.collection<OrderDocument>("orders");

	const {
		page = 1,
		pageSize = 20,
		status,
		shopId,
		search,
	} = query || {};

	// Build filter
	const filter: Document = {};
	if (status) {
		filter.status = status;
	}
	if (shopId) {
		filter.shopId = shopId;
	}
	const term = search?.trim().replace(/^#/, "");
	if (term) {
		const pattern = anyTermPattern(term);
		const shops = await db
			.collection("shops")
			.find(
				{ $or: [{ name: { $regex: pattern, $options: "i" } }, { owner_name: { $regex: pattern, $options: "i" } }, { phone: { $regex: pattern, $options: "i" } }] },
				{ projection: { _id: 1 } },
			)
			.toArray();
		const or: Document[] = [{ shopId: { $in: shops.map((s) => s._id.toString()) } }];
		// The order number shown everywhere is the end of the order's id, e.g. #CCE681 (a full id works too).
		if (/^[0-9a-f]{3,24}$/i.test(term)) {
			or.push({ $expr: { $regexMatch: { input: { $toString: "$_id" }, regex: `${escapeRegex(term.toLowerCase())}$` } } });
		}
		filter.$or = or;
	}

	// Get total count
	const totalCount = await collection.countDocuments(filter);

	// Calculate pagination
	const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
	const currentPage = Math.min(Math.max(1, page), totalPages);
	const skip = (currentPage - 1) * pageSize;

	// Fetch orders
	const cursor = collection.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize);
	const docs = await cursor.toArray();

	return {
		items: docs.map(orderFromDoc),
		totalCount,
		page: currentPage,
		pageSize,
		totalPages,
	};
}

// Keep backward compatibility
export async function listAllOrders(): Promise<Order[]> {
	const db = await getDb();
	const collection = db.collection<OrderDocument>("orders");
	const docs = await collection.find({}).sort({ createdAt: -1 }).toArray();
	return docs.map(orderFromDoc);
}

export async function getOrderById(id: string): Promise<Order | null> {
	const db = await getDb();
	const collection = db.collection<OrderDocument>("orders");

	if (!ObjectId.isValid(id)) {
		return null;
	}

	const doc = await collection.findOne({ _id: new ObjectId(id) });
	return doc ? orderFromDoc(doc) : null;
}

export async function createOrder(order: Omit<Order, "id" | "createdAt" | "status">): Promise<Order> {
	const db = await getDb();
	const collection = db.collection<OrderDocument>("orders");

	const newOrder: OrderDocument = {
		...order,
		status: "pending",
		createdAt: new Date().toISOString(),
	};

	const result = await collection.insertOne(newOrder);
	return orderFromDoc({ ...newOrder, _id: result.insertedId });
}

export async function updateOrder(id: string, updates: Partial<Omit<Order, "id" | "createdAt">>): Promise<Order | null> {
	const db = await getDb();
	const collection = db.collection<OrderDocument>("orders");

	if (!ObjectId.isValid(id)) {
		return null;
	}

	const result = await collection.findOneAndUpdate(
		{ _id: new ObjectId(id) },
		{ $set: { ...updates, updatedAt: new Date().toISOString() } },
		{ returnDocument: "after" }
	);

	return result ? orderFromDoc(result) : null;
}

export async function updateOrderStatus(id: string, status: Order["status"]): Promise<Order | null> {
	return updateOrder(id, { status });
}

export async function deleteOrder(id: string): Promise<boolean> {
	const db = await getDb();
	const collection = db.collection<OrderDocument>("orders");

	if (!ObjectId.isValid(id)) {
		return false;
	}

	const result = await collection.deleteOne({ _id: new ObjectId(id) });
	return result.deletedCount > 0;
}


export const ORDER_STATUSES: Order["status"][] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

/**
 * Turns `[{ productId, qty }]` from a request into priced order lines using the product's current
 * wholesale price from the database (a price sent by the browser is ignored), plus the total.
 */
export async function priceOrderItems(raw: unknown): Promise<{ items: OrderItem[]; total: number } | { error: string }> {
	if (!Array.isArray(raw) || raw.length === 0 || raw.length > 200) return { error: "Add at least one item" };
	const lines: { productId: string; qty: number }[] = [];
	for (const r of raw as { productId?: unknown; qty?: unknown }[]) {
		const productId = typeof r?.productId === "string" ? r.productId : "";
		const qty = Number(r?.qty);
		if (!ObjectId.isValid(productId)) return { error: "Unknown product in the order" };
		if (!Number.isInteger(qty) || qty < 1 || qty > 100000) return { error: "Quantities must be whole numbers of 1 or more" };
		lines.push({ productId, qty });
	}
	const db = await getDb();
	const products = await db
		.collection("products")
		.find({ _id: { $in: lines.map((l) => new ObjectId(l.productId)) } }, { projection: { wholesale_price: 1 } })
		.toArray();
	const price = new Map(products.map((p) => [p._id.toString(), Number(p.wholesale_price) || 0]));
	const items: OrderItem[] = [];
	for (const l of lines) {
		if (!price.has(l.productId)) return { error: "A product in the order no longer exists" };
		items.push({ productId: l.productId, qty: l.qty, price: price.get(l.productId)! });
	}
	const total = Math.round(items.reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100;
	return { items, total };
}

/**
 * A customer cancels their own order. Only works while it is still "pending" (not yet confirmed
 * by Jai Mata Di) and only for their own shop. Null when there's no such order.
 */
export async function cancelPendingOrder(id: string, shopId: string): Promise<Order | null> {
	if (!ObjectId.isValid(id)) return null;
	const db = await getDb();
	const result = await db
		.collection<OrderDocument>("orders")
		.findOneAndUpdate({ _id: new ObjectId(id), shopId, status: "pending" }, { $set: { status: "cancelled", updatedAt: new Date().toISOString() } }, { returnDocument: "after" });
	return result ? orderFromDoc(result) : null;
}

/** Delivered orders of one shop, oldest first (the khata counts them until a bill is made). */
export async function listDeliveredOrdersByShop(shopId: string): Promise<Order[]> {
	const db = await getDb();
	const docs = await db.collection<OrderDocument>("orders").find({ shopId, status: "delivered" }).sort({ createdAt: 1 }).toArray();
	return docs.map(orderFromDoc);
}
