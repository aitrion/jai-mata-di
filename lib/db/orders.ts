import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";
import { Order, PaginatedResponse } from "../types";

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
};

export async function listOrders(query?: OrderQuery): Promise<PaginatedResponse<Order>> {
	const db = await getDb();
	const collection = db.collection<OrderDocument>("orders");

	const {
		page = 1,
		pageSize = 20,
		status,
		shopId,
	} = query || {};

	// Build filter
	const filter: any = {};
	if (status) {
		filter.status = status;
	}
	if (shopId) {
		filter.shopId = shopId;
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
		{ $set: updates },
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

