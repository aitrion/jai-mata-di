import { requireAdmin } from "../_guard";
import { getAdminUser } from "@/lib/auth/session";
import { listBills, createBill, getBillByBillNumber, fillMissingMrp } from "@/lib/db/bills";
import { NextRequest, NextResponse } from "next/server";
import { resolveBillShopId } from "@/lib/db/shops";
import { computeTotals, sanitizeDiscount, sanitizeGstRate, sanitizeLines } from "@/lib/billing";

export async function GET(req: NextRequest) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const { searchParams } = new URL(req.url);
		const page = Number(searchParams.get("page") || "1");
		const pageSize = Number(searchParams.get("pageSize") || "20");
		const search = searchParams.get("search") || undefined;
		const startDate = searchParams.get("startDate") || undefined;
		const endDate = searchParams.get("endDate") || undefined;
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
			shopId: (await resolveBillShopId(body.shopId, customerPhone)) ?? undefined,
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

