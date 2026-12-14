import { NextRequest } from "next/server";
import { requireCustomer } from "../_guard";
import { createOrder, priceOrderItems } from "@/lib/db/orders";
import { bad } from "@/lib/validate";

/**
 * The customer places an order for their own shop. Prices come from the catalogue (anything the
 * browser sends is ignored); the order starts as "pending" and shows up on the admin Orders page.
 */
export async function POST(req: NextRequest) {
	try {
		const me = await requireCustomer();
		if (me instanceof Response) return me;

		const body = await req.json().catch(() => null);
		const priced = await priceOrderItems(body?.items);
		if ("error" in priced) return bad(priced.error);

		const order = await createOrder({ shopId: me.shop.id, items: priced.items, total: priced.total });
		return Response.json(order, { status: 201 });
	} catch (error) {
		console.error("Customer order error:", error);
		return bad("Couldn't place the order. Please try again.", 500);
	}
}
