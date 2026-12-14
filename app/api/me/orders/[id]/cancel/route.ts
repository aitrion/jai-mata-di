import { NextRequest } from "next/server";
import { requireCustomer } from "../../../_guard";
import { cancelPendingOrder } from "@/lib/db/orders";
import { bad } from "@/lib/validate";

/** The customer cancels one of their own orders while it is still waiting for confirmation. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	try {
		const me = await requireCustomer();
		if (me instanceof Response) return me;
		const { id } = await params;
		const order = await cancelPendingOrder(id, me.shop.id);
		if (!order) return bad("This order can't be cancelled any more. Please call us.", 409);
		return Response.json(order);
	} catch (error) {
		console.error("Cancel order error:", error);
		return bad("Couldn't cancel the order. Please try again.", 500);
	}
}
