import { KHATA_KINDS, PAYMENT_MODES, type KhataKind, type PaymentMode } from "@/lib/khata";
import { num, optStr } from "@/lib/validate";

/** Checks the fields of a khata entry sent by the admin. Returns the clean values or an error message. */
export function parseKhataEntry(body: unknown):
	| { ok: true; value: { kind: KhataKind; amount: number; at: string; mode?: PaymentMode; note?: string } }
	| { ok: false; error: string } {
	const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
	const kind = KHATA_KINDS.includes(b.kind as KhataKind) ? (b.kind as KhataKind) : null;
	const amount = num(b.amount, { min: 0.01, max: 1e8 });
	const atMs = typeof b.at === "string" ? Date.parse(b.at) : NaN;
	const mode = PAYMENT_MODES.includes(b.mode as PaymentMode) ? (b.mode as PaymentMode) : null;
	const note = optStr(b.note, 200);

	if (!kind) return { ok: false, error: "Choose amount due or payment received" };
	if (amount === null) return { ok: false, error: "Enter an amount more than ₹0" };
	if (!Number.isFinite(atMs)) return { ok: false, error: "Pick the date and time" };
	if (atMs > Date.now() + 24 * 3600 * 1000) return { ok: false, error: "The date can't be in the future" };
	if (atMs < Date.parse("2000-01-01")) return { ok: false, error: "Check the date" };
	if (kind === "payment" && !mode) return { ok: false, error: "Pick how they paid" };
	if (note === null) return { ok: false, error: "Keep the note under 200 characters" };

	return {
		ok: true,
		value: {
			kind,
			amount: Math.round(amount * 100) / 100,
			at: new Date(atMs).toISOString(),
			...(kind === "payment" && mode ? { mode } : {}),
			...(note ? { note } : {}),
		},
	};
}
