import { NextResponse } from "next/server";
import { requireAdmin } from "../../../_guard";
import { getOrderById } from "@/lib/db/orders";
import { getShopById } from "@/lib/db/shops";
import { getBillingInfo } from "@/lib/db/products";
import { getBillsForOrders } from "@/lib/db/bills";

/** Everything the bill page needs to start a bill from a customer order: the shop and the order's items. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
	const guard = await requireAdmin();
	if (guard) return guard;
	try {
		const { id } = await params;
		const order = await getOrderById(id);
		if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
		if (order.status === "cancelled") return NextResponse.json({ error: "This order was cancelled" }, { status: 400 });

		const [shop, info, bills] = await Promise.all([
			getShopById(order.shopId),
			getBillingInfo(order.items.map((i) => i.productId)),
			getBillsForOrders([order.id]),
		]);
		if (!shop) return NextResponse.json({ error: "The shop for this order no longer exists" }, { status: 400 });

		return NextResponse.json({
			orderId: order.id,
			orderRef: order.id.slice(-6).toUpperCase(),
			bill: bills.get(order.id) ?? null,
			shop,
			items: order.items.map((i) => {
				const p = info.get(i.productId);
				return { productId: i.productId, productName: p?.label ?? "Product no longer listed", hsnCode: p?.hsnCode ?? "N/A", batchNo: p?.batchNo, expiry: p?.expiry, mrp: p?.mrp, qty: i.qty, rate: i.price, stock: p?.stock };
			}),
		});
	} catch (error) {
		console.error("Error preparing bill from order:", error);
		return NextResponse.json({ error: "Couldn't load the order" }, { status: 500 });
	}
}
