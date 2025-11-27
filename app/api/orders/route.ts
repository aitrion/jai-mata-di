import { NextRequest } from "next/server";
import { createOrder } from "@/lib/repo/orders";
import { Order } from "@/lib/types";

export async function POST(req: NextRequest) {
	try {
		const body = (await req.json()) as Partial<Order>;
		if (!body?.shopId || !Array.isArray(body?.items) || typeof body?.total !== "number") {
			return Response.json({ error: "Invalid payload" }, { status: 400 });
		}
		const saved = createOrder({
			shopId: body.shopId,
			items: body.items,
			total: body.total,
		} as any);
		return Response.json(saved, { status: 201 });
	} catch {
		return Response.json({ error: "Bad Request" }, { status: 400 });
	}
}


