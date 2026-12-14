import { NextRequest } from "next/server";
import { getAdminUser } from "@/lib/auth/session";
import { createPayment, PAYMENT_MODES, type PaymentMode } from "@/lib/db/payments";
import { getShopById } from "@/lib/db/shops";
import { bad, num, optStr } from "@/lib/validate";

/** Admin records money received from a shop. It shows in that shop's khata (admin and customer). */
export async function POST(req: NextRequest) {
	try {
		const admin = await getAdminUser();
		if (!admin) return bad("Unauthorized", 401);

		const body = await req.json().catch(() => null);
		const shopId = typeof body?.shopId === "string" ? body.shopId : "";
		const amount = num(body?.amount, { min: 0.01, max: 1e8 });
		const date = typeof body?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : null;
		const mode = PAYMENT_MODES.includes(body?.mode) ? (body.mode as PaymentMode) : null;
		const note = optStr(body?.note, 200);

		if (!shopId || !(await getShopById(shopId))) return bad("Shop not found", 404);
		if (amount === null) return bad("Enter the amount received");
		if (!date) return bad("Pick the date the money was received");
		if (!mode) return bad("Pick how they paid");
		if (note === null) return bad("Keep the note under 200 characters");

		const payment = await createPayment({ shopId, amount: Math.round(amount * 100) / 100, date, mode, note: note || undefined, createdBy: admin.id });
		return Response.json(payment, { status: 201 });
	} catch (error) {
		console.error("Record payment error:", error);
		return bad("Couldn't save the payment. Please try again.", 500);
	}
}
