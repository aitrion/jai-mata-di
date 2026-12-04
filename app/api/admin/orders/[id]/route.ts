import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "../../_guard";
import { getOrderById, updateOrder, updateOrderStatus, deleteOrder, ORDER_STATUSES, priceOrderItems } from "@/lib/db/orders";
import { Order } from "@/lib/types";

export async function GET(
	req: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const { id } = await params;
		const order = await getOrderById(id);

		if (!order) {
			return NextResponse.json({ error: "Order not found" }, { status: 404 });
		}

		return Response.json(order);
	} catch (error) {
		console.error("Error fetching order:", error);
		return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
	}
}

export async function PUT(
	req: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
	const guard = await requireAdmin();
	if (guard) return guard;

		const { id } = await params;
		const body = await req.json().catch(() => null);
		if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request" }, { status: 400 });

		// Status change only
		if (body.status !== undefined) {
			if (!ORDER_STATUSES.includes(body.status)) {
				return NextResponse.json({ error: `Status must be one of: ${ORDER_STATUSES.join(", ")}` }, { status: 400 });
			}
			const updated = await updateOrderStatus(id, body.status);
			if (!updated) {
				return NextResponse.json({ error: "Order not found" }, { status: 404 });
			}
			return Response.json(updated);
		}

		// Otherwise shop and/or items. The total is always recalculated from database prices;
		// a total sent in the request is ignored.
		const updates: Partial<Omit<Order, "id" | "createdAt">> = {};
		if (body.shopId !== undefined) {
			if (typeof body.shopId !== "string" || !body.shopId) return NextResponse.json({ error: "Invalid shop" }, { status: 400 });
			updates.shopId = body.shopId;
		}
		if (body.items !== undefined) {
			const priced = await priceOrderItems(body.items);
			if ("error" in priced) return NextResponse.json({ error: priced.error }, { status: 400 });
			updates.items = priced.items;
			updates.total = priced.total;
		}

		const updatedOrder = await updateOrder(id, updates);

		if (!updatedOrder) {
			return NextResponse.json({ error: "Order not found" }, { status: 404 });
		}

		return Response.json(updatedOrder);
	} catch (error) {
		console.error("Error updating order:", error);
		return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
	}
}

export async function DELETE(
	req: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const { id } = await params;
		const deleted = await deleteOrder(id);

		if (!deleted) {
			return NextResponse.json({ error: "Order not found" }, { status: 404 });
		}

		return NextResponse.json({ success: true, message: "Order deleted successfully" });
	} catch (error) {
		console.error("Error deleting order:", error);
		return NextResponse.json({ error: "Failed to delete order" }, { status: 500 });
	}
}


