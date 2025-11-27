import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "../../_guard";
import { getOrderById, updateOrder, updateOrderStatus, deleteOrder } from "@/lib/db/orders";
import { Order, OrderItem } from "@/lib/types";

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
	const body = await req.json();

		// If status is provided, update status
		if (body.status) {
			const updated = await updateOrderStatus(id, body.status);
			if (!updated) {
				return NextResponse.json({ error: "Order not found" }, { status: 404 });
			}
	return Response.json(updated);
		}

		// Otherwise, update other fields
		const updates: Partial<Omit<Order, "id" | "createdAt">> = {};

		if (body.shopId !== undefined) updates.shopId = String(body.shopId);
		if (body.items !== undefined) {
			const mappedItems: OrderItem[] = body.items.map((item: any) => ({
				productId: String(item.productId),
				qty: Number(item.qty),
				price: Number(item.price),
			}));
			updates.items = mappedItems;
			// Recalculate total if items changed
			updates.total = mappedItems.reduce((sum: number, item: OrderItem) => sum + (item.price * item.qty), 0);
		}
		if (body.total !== undefined) updates.total = Number(body.total);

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


