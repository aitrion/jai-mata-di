import { requireAdmin } from "../_guard";
import { listBills, createBill, getBillByBillNumber } from "@/lib/db/bills";
import { NextRequest, NextResponse } from "next/server";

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

export async function POST(req: NextRequest) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		// Get userId from cookies
		const cookiesList = req.cookies;
		const userId = cookiesList.get("userId")?.value;

		const body = await req.json();
		const { billNumber, billDate, customerName, customerAddress, customerPhone, customerGST, items, subtotal, gstRate, gstAmount, total } = body;

		// Validate required fields
		if (!billNumber || !billDate || !customerName || !customerAddress || !customerPhone || !Array.isArray(items) || items.length === 0) {
			return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
		}

		// Check if bill number already exists
		const existingBill = await getBillByBillNumber(billNumber);
		if (existingBill) {
			return NextResponse.json({ error: "Bill number already exists" }, { status: 400 });
		}

		const newBill = await createBill({
			billNumber,
			billDate,
			customerName,
			customerAddress,
			customerPhone,
			customerGST: customerGST || undefined,
			items,
			subtotal: Number(subtotal) || 0,
			gstRate: Number(gstRate) || 18,
			gstAmount: Number(gstAmount) || 0,
			total: Number(total) || 0,
			createdBy: userId || undefined,
		});

		return NextResponse.json(newBill, { status: 201 });
	} catch (error) {
		console.error("Error creating bill:", error);
		return NextResponse.json({ error: "Failed to create bill" }, { status: 500 });
	}
}

