import { requireAdmin } from "../_guard";
import { listOrders, createOrder, priceOrderItems } from "@/lib/db/orders";
import { getBillsForOrders } from "@/lib/db/bills";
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
		const search = searchParams.get("search")?.trim().slice(0, 100) || undefined;

		const data = await listOrders({
			page: Number.isFinite(page) ? page : 1,
			pageSize: [10, 20, 50, 100].includes(pageSize) ? pageSize : 20,
			status: status || undefined,
			shopId,
			search,
		});

		// Which orders already have a bill (so the page shows "Bill …" instead of "Make bill").
		const bills = await getBillsForOrders(data.items.map((o) => o.id));
		return Response.json({ ...data, items: data.items.map((o) => ({ ...o, bill: bills.get(o.id) ?? null })) });
	} catch (error) {
		console.error("Error fetching orders:", error);
		return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
	}
}

export async function POST(req: NextRequest) {
	try {
	const guard = await requireAdmin();
	if (guard) return guard;

		const body = await req.json().catch(() => null);
		if (typeof body?.shopId !== "string" || !body.shopId) {
			return NextResponse.json({ error: "Pick a shop for the order" }, { status: 400 });
		}
		const priced = await priceOrderItems(body.items);
		if ("error" in priced) return NextResponse.json({ error: priced.error }, { status: 400 });

		const order: Omit<Order, "id" | "createdAt" | "status"> = { shopId: body.shopId, items: priced.items, total: priced.total };

		const created = await createOrder(order);
		return Response.json(created, { status: 201 });
	} catch (error) {
		console.error("Error creating order:", error);
		return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
	}
}


