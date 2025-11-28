import { Order } from "../types";

const orders: Order[] = [];

export function createOrder(order: Omit<Order, "id" | "createdAt" | "status">): Order {
	const id = `ord_${(orders.length + 1).toString().padStart(5, "0")}`;
	const createdAt = new Date().toISOString();
	const status: Order["status"] = "pending";
	const full: Order = { id, createdAt, status, ...order };
	orders.push(full);
	return full;
}

export function listOrders(): Order[] {
	return [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function updateOrderStatus(id: string, status: Order["status"]): Order | undefined {
	const idx = orders.findIndex((o) => o.id === id);
	if (idx === -1) return undefined;
	orders[idx].status = status;
	return orders[idx];
}


