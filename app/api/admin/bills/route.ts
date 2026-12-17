import { requireAdmin } from "../_guard";
import { getAdminUser } from "@/lib/auth/session";
import { listBills, createBill, getBillByBillNumber, fillMissingMrp, getBillsForOrders } from "@/lib/db/bills";
import { getOrderById } from "@/lib/db/orders";
import { NextRequest, NextResponse } from "next/server";
import { resolveBillShopId } from "@/lib/db/shops";
import { computeTotals, sanitizeDiscount, sanitizeGstRate, sanitizeLines } from "@/lib/billing";
import { getBusinessProfile } from "@/lib/db/settings";

export async function GET(req: NextRequest) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const { searchParams } = new URL(req.url);
		const page = Number(searchParams.get("page") || "1");
		const pageSize = Number(searchParams.get("pageSize") || "20");
		const search = searchParams.get("search") || undefined;
		// Dates as YYYY-MM-DD; anything else is ignored.
		const isDay = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);
		const startDate = isDay(searchParams.get("startDate"));
		const endDate = isDay(searchParams.get("endDate"));
		const customerPhone = searchParams.get("customerPhone") || undefined;

		const data = await listBills({
			page: Number.isFinite(page) ? page : 1,
			pageSize: [10, 20, 50, 100].includes(pageSize) ? pageSize : 20,
			search,
			startDate,
			endDate,
			customerPhone,
		});

		return NextResponse.json(data);
	} catch (error) {
		console.error("Error fetching bills:", error);
		return NextResponse.json({ error: "Failed to fetch bills" }, { status: 500 });
	}
}

function billTotals(items: Parameters<typeof computeTotals>[0], gstRate: number, discount: ReturnType<typeof sanitizeDiscount>) {
	const { subtotal, gstAmount, discountAmount, total } = computeTotals(items, gstRate, discount);
	return discountAmount > 0
		? { subtotal, gstAmount, total, discountType: discount.type, discountValue: discount.value, discountAmount }
		: { subtotal, gstAmount, total };
}

export async function POST(req: NextRequest) {
	try {
		const admin = await getAdminUser();
		if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		const userId = admin.id;

		const body = await req.json();
		const billNumber = String(body.billNumber ?? "").trim();
		const billDate = String(body.billDate ?? "").trim();
		const customerName = String(body.customerName ?? "").trim();
		const customerAddress = String(body.customerAddress ?? "").trim();
		const customerPhone = String(body.customerPhone ?? "").trim();
		const customerGST = String(body.customerGST ?? "").trim();

		// Never trust totals from the browser: recompute them from the items.
		const items = await fillMissingMrp(sanitizeLines(body.items));
		const gstRate = sanitizeGstRate(body.gstRate);
		const discount = sanitizeDiscount(body.discountType, body.discountValue);

		// Validate required fields
		if (!billNumber || !billDate || !customerName || !customerAddress || !customerPhone || items.length === 0) {
			return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
		}

		// A bill made from a customer order: one bill per order, and it belongs to that order's shop.
		let orderId: string | undefined;
		let orderShopId: string | undefined;
		if (body.orderId) {
			const order = await getOrderById(String(body.orderId));
			if (!order) return NextResponse.json({ error: "That order no longer exists" }, { status: 400 });
			const already = (await getBillsForOrders([order.id])).get(order.id);
			if (already) return NextResponse.json({ error: `This order already has bill ${already.billNumber}` }, { status: 400 }); // not 409: the page retries 409s with a new bill number
			orderId = order.id;
			orderShopId = order.shopId;
		}

		// Check if bill number already exists
		const existingBill = await getBillByBillNumber(billNumber);
		if (existingBill) {
			return NextResponse.json({ error: "Bill number already exists" }, { status: 409 });
		}

		const newBill = await createBill({
			billNumber,
			billDate,
			customerName,
			customerAddress,
			customerPhone,
			customerGST: customerGST || undefined,
			items,
			gstRate,
			...billTotals(items, gstRate, discount),
			createdBy: userId || undefined,
			shopId: orderShopId ?? (await resolveBillShopId(body.shopId, customerPhone)) ?? undefined,
			...(orderId ? { orderId } : {}),
			// A copy of the business details as they are today: changing Settings later won't change this bill.
			seller: await getBusinessProfile(),
		});

		return NextResponse.json(newBill, { status: 201 });
	} catch (error) {
		// Unique index on billNumber: two saves raced for the same number.
		if ((error as { code?: number })?.code === 11000) {
			return NextResponse.json({ error: "This bill number is already used. Pick another number." }, { status: 409 });
		}
		console.error("Error creating bill:", error);
		return NextResponse.json({ error: "Failed to create bill" }, { status: 500 });
	}
}

