import { round2 } from "../billing";
import { istDay, PAYMENT_MODE_LABEL, type PaymentMode } from "../khata";
import { listBillsByShop, type Bill } from "./bills";
import { listDeliveredOrdersByShop } from "./orders";
import { listKhataEntries } from "./khata";

/**
 * One line of a shop's khata. What the shop owes goes up with a bill, a delivered order that has
 * no bill yet (its bill replaces it later) or an amount due the admin adds by hand; it goes down
 * with a payment.
 */
export type LedgerEntry = {
	type: "bill" | "order" | "due" | "payment";
	id: string;
	/** When it happened (ISO). */
	at: string;
	/** False when only the day is known (a bill dated on another day than it was typed). */
	timed: boolean;
	/** "Bill BILL-202612-1234", "Order #CCE681", "Amount due", "Payment received" */
	label: string;
	note?: string;
	/** Payments: how they paid. */
	mode?: PaymentMode;
	/** Hand-added entries: the admin's own note (for editing). */
	memo?: string;
	/** What the shop owes more. */
	debit: number;
	/** What the shop paid. */
	credit: number;
	/** Balance due after this line. */
	balance: number;
	/** Added by hand, so the admin can edit or delete it. */
	editable: boolean;
};

export type Ledger = {
	entries: LedgerEntry[]; // newest first
	/** Everything the shop owes: bills, unbilled delivered orders and amounts due. */
	billed: number;
	paid: number;
	/** Still to pay (negative = paid in advance). */
	balance: number;
	/** How many delivered orders are still waiting for their bill. */
	unbilledOrders: number;
	bills: Bill[];
};

/** A bill's time: when it was typed, if that was on the bill's own date; otherwise just its date. */
function billTime(b: Bill): { at: string; timed: boolean } {
	const day = /^\d{4}-\d{2}-\d{2}/.test(b.billDate ?? "") ? b.billDate.slice(0, 10) : istDay(b.createdAt);
	return istDay(b.createdAt) === day ? { at: b.createdAt, timed: true } : { at: new Date(`${day}T00:00:00+05:30`).toISOString(), timed: false };
}

export async function getLedger(shopId: string): Promise<Ledger> {
	const [bills, delivered, manual] = await Promise.all([listBillsByShop(shopId), listDeliveredOrdersByShop(shopId), listKhataEntries(shopId)]);
	// Once a bill is made from an order, the bill takes the order's place.
	const billedOrderIds = new Set(bills.map((b) => b.orderId).filter(Boolean));
	const unbilled = delivered.filter((o) => !billedOrderIds.has(o.id));

	type Line = Omit<LedgerEntry, "balance">;
	const lines: Line[] = [
		...bills.map((b) => ({
			type: "bill" as const,
			id: b.id,
			...billTime(b),
			label: `Bill ${b.billNumber}`,
			note: `${b.items.length} item${b.items.length === 1 ? "" : "s"}${b.orderId ? ` · for order #${b.orderId.slice(-6).toUpperCase()}` : ""}`,
			debit: b.total,
			credit: 0,
			editable: false,
		})),
		...unbilled.map((o) => ({
			type: "order" as const,
			id: o.id,
			at: o.updatedAt || o.createdAt,
			timed: true,
			label: `Order #${o.id.slice(-6).toUpperCase()}`,
			note: "Delivered · bill to follow (before GST)",
			debit: o.total,
			credit: 0,
			editable: false,
		})),
		...manual.map((e): Line =>
			e.kind === "payment"
				? {
						type: "payment",
						id: e.id,
						at: e.at,
						timed: true,
						label: "Payment received",
						note: [e.mode ? PAYMENT_MODE_LABEL[e.mode] : "", e.note].filter(Boolean).join(" · ") || undefined,
						mode: e.mode,
						memo: e.note,
						debit: 0,
						credit: e.amount,
						editable: true,
					}
				: { type: "due", id: e.id, at: e.at, timed: true, label: "Amount due", note: e.note, memo: e.note, debit: e.amount, credit: 0, editable: true },
		),
	].sort((a, b) => a.at.localeCompare(b.at));

	let balance = 0;
	const entries: LedgerEntry[] = lines.map((l) => {
		balance = round2(balance + l.debit - l.credit);
		return { ...l, balance };
	});

	const billed = round2(lines.reduce((s, l) => s + l.debit, 0));
	const paid = round2(lines.reduce((s, l) => s + l.credit, 0));
	return { entries: entries.reverse(), billed, paid, balance: round2(billed - paid), unbilledOrders: unbilled.length, bills };
}
