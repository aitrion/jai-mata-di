import { requireAdmin } from "../../_guard";
import { getBillById, getBillByBillNumber, updateBill, deleteBill, fillMissingMrp } from "@/lib/db/bills";
import { computeTotals, sanitizeDiscount, sanitizeGstRate, sanitizeLines } from "@/lib/billing";
import { NextRequest, NextResponse } from "next/server";
import { resolveBillShopId } from "@/lib/db/shops";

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

		const existing = await getBillById(id);
		if (!existing) {
			return NextResponse.json({ error: "Bill not found" }, { status: 404 });
		}

		const updates: Record<string, unknown> = {};
		if (body.billNumber !== undefined) {
			const billNumber = String(body.billNumber).trim();
			if (!billNumber) return NextResponse.json({ error: "Bill number is required" }, { status: 400 });
			if (billNumber !== existing.billNumber && (await getBillByBillNumber(billNumber))) {
				return NextResponse.json({ error: "Bill number already exists" }, { status: 409 });
			}
			updates.billNumber = billNumber;
		}
		if (body.billDate !== undefined) updates.billDate = String(body.billDate);
		if (body.customerName !== undefined) updates.customerName = String(body.customerName);
		if (body.customerAddress !== undefined) updates.customerAddress = String(body.customerAddress);
		if (body.customerPhone !== undefined) updates.customerPhone = String(body.customerPhone);
		if (body.customerGST !== undefined) updates.customerGST = String(body.customerGST);

		// Re-link the bill to the customer's shop when the picked shop or the phone changes.
		if (body.shopId !== undefined || body.customerPhone !== undefined) {
			updates.shopId = await resolveBillShopId(body.shopId ?? existing.shopId, String(body.customerPhone ?? existing.customerPhone));
		}

		// Totals are always derived from the stored or updated items, never taken from the request.
		if (body.items !== undefined || body.gstRate !== undefined || body.discountType !== undefined || body.discountValue !== undefined) {
			const items = body.items !== undefined ? await fillMissingMrp(sanitizeLines(body.items)) : existing.items;
			if (items.length === 0) {
				return NextResponse.json({ error: "A bill needs at least one item" }, { status: 400 });
			}
			const gstRate = body.gstRate !== undefined ? sanitizeGstRate(body.gstRate) : existing.gstRate;
			const discount =
				body.discountValue !== undefined || body.discountType !== undefined
					? sanitizeDiscount(body.discountType ?? existing.discountType, body.discountValue ?? existing.discountValue)
					: sanitizeDiscount(existing.discountType, existing.discountValue);
			const { subtotal, gstAmount, discountAmount, total } = computeTotals(items, gstRate, discount);
			Object.assign(updates, {
				items,
				gstRate,
				subtotal,
				gstAmount,
				total,
				discountType: discountAmount > 0 ? discount.type : null,
				discountValue: discountAmount > 0 ? discount.value : null,
				discountAmount: discountAmount > 0 ? discountAmount : null,
			});
		}

		const updatedBill = await updateBill(id, updates);

		if (!updatedBill) {
			return NextResponse.json({ error: "Bill not found" }, { status: 404 });
		}

		return NextResponse.json(updatedBill);
	} catch (error) {
		// Unique index on billNumber: two saves raced for the same number.
		if ((error as { code?: number })?.code === 11000) {
			return NextResponse.json({ error: "This bill number is already used. Pick another number." }, { status: 409 });
		}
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

