import { requireAdmin } from "../_guard";
import { listOrders, createOrder } from "@/lib/db/orders";
import { NextRequest, NextResponse } from "next/server";
import { Order } from "@/lib/types";

export async function GET(req: NextRequest) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const { searchParams } = new URL(req.url);
		const page = Number(searchParams.get("page") || "1");
		const pageSize = Number(searchParams.get("pageSize") || "20");
		const status = searchParams.get("status") as Order["status"] | null;
		const shopId = searchParams.get("shopId") || undefined;

		const data = await listOrders({
			page: Number.isFinite(page) ? page : 1,
			pageSize: [10, 20, 50, 100].includes(pageSize) ? pageSize : 20,
			status: status || undefined,
			shopId,
		});

		return Response.json(data);
	} catch (error) {
		console.error("Error fetching orders:", error);
		return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
	}
}

export async function POST(req: NextRequest) {
	try {
	const guard = await requireAdmin();
	if (guard) return guard;

		const body = await req.json();
		if (!body?.shopId || !body?.items || !Array.isArray(body.items) || body.items.length === 0) {
			return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
		}

		// Calculate total
		const total = body.items.reduce((sum: number, item: any) => sum + (item.price * item.qty), 0);

		const order: Omit<Order, "id" | "createdAt" | "status"> = {
			shopId: String(body.shopId),
			items: body.items.map((item: any) => ({
				productId: String(item.productId),
				qty: Number(item.qty),
				price: Number(item.price),
			})),
			total: total,
		};

		const created = await createOrder(order);
		return Response.json(created, { status: 201 });
	} catch (error) {
		console.error("Error creating order:", error);
		return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
	}
}


