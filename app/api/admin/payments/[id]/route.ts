import { NextRequest } from "next/server";
import { requireAdmin } from "../../_guard";
import { deletePayment } from "@/lib/db/payments";
import { bad } from "@/lib/validate";

/** Removes a payment entered by mistake. */
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;
		const { id } = await params;
		if (!(await deletePayment(id))) return bad("Payment not found", 404);
		return Response.json({ ok: true });
	} catch (error) {
		console.error("Delete payment error:", error);
		return bad("Couldn't delete the payment. Please try again.", 500);
	}
}
