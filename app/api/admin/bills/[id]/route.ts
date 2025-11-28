import { requireAdmin } from "../../_guard";
import { getBillById, updateBill, deleteBill } from "@/lib/db/bills";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
	req: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const { id } = await params;
		const bill = await getBillById(id);

		if (!bill) {
			return NextResponse.json({ error: "Bill not found" }, { status: 404 });
		}

		return NextResponse.json(bill);
	} catch (error) {
		console.error("Error fetching bill:", error);
		return NextResponse.json({ error: "Failed to fetch bill" }, { status: 500 });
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

		const updates: any = {};
		if (body.billNumber !== undefined) updates.billNumber = String(body.billNumber);
		if (body.billDate !== undefined) updates.billDate = String(body.billDate);
		if (body.customerName !== undefined) updates.customerName = String(body.customerName);
		if (body.customerAddress !== undefined) updates.customerAddress = String(body.customerAddress);
		if (body.customerPhone !== undefined) updates.customerPhone = String(body.customerPhone);
		if (body.customerGST !== undefined) updates.customerGST = String(body.customerGST);
		if (body.items !== undefined) updates.items = Array.isArray(body.items) ? body.items : [];
		if (body.subtotal !== undefined) updates.subtotal = Number(body.subtotal);
		if (body.gstRate !== undefined) updates.gstRate = Number(body.gstRate);
		if (body.gstAmount !== undefined) updates.gstAmount = Number(body.gstAmount);
		if (body.total !== undefined) updates.total = Number(body.total);

		const updatedBill = await updateBill(id, updates);

		if (!updatedBill) {
			return NextResponse.json({ error: "Bill not found" }, { status: 404 });
		}

		return NextResponse.json(updatedBill);
	} catch (error) {
		console.error("Error updating bill:", error);
		return NextResponse.json({ error: "Failed to update bill" }, { status: 500 });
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
		const deleted = await deleteBill(id);

		if (!deleted) {
			return NextResponse.json({ error: "Bill not found" }, { status: 404 });
		}

		return NextResponse.json({ success: true, message: "Bill deleted successfully" });
	} catch (error) {
		console.error("Error deleting bill:", error);
		return NextResponse.json({ error: "Failed to delete bill" }, { status: 500 });
	}
}

