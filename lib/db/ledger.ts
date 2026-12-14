import { round2 } from "../billing";
import { listBillsByShop, type Bill } from "./bills";
import { listPaymentsByShop, PAYMENT_MODE_LABEL, type Payment } from "./payments";

/** One line of a shop's khata: a bill adds to what they owe, a payment takes it off. */
export type LedgerEntry = {
	type: "bill" | "payment";
	id: string;
	/** YYYY-MM-DD */
	date: string;
	/** "Bill BILL-202612-1234" or "Payment · UPI" */
	label: string;
	note?: string;
	/** Bill amount (what they owe). */
	debit: number;
	/** Payment amount (what they paid). */
	credit: number;
	/** Balance due after this line. */
	balance: number;
};

export type Ledger = {
	entries: LedgerEntry[]; // newest first
	billed: number;
	paid: number;
	/** Still to pay (negative = paid in advance). */
	balance: number;
	bills: Bill[];
	payments: Payment[];
};

/** YYYY-MM-DD of a bill (older bills may hold a full timestamp). */
const day = (value: string) => (/^\d{4}-\d{2}-\d{2}/.test(value ?? "") ? value.slice(0, 10) : new Date(value).toISOString().slice(0, 10));

export async function getLedger(shopId: string): Promise<Ledger> {
	const [bills, payments] = await Promise.all([listBillsByShop(shopId), listPaymentsByShop(shopId)]);

	const lines = [
		...bills.map((b) => ({ type: "bill" as const, id: b.id, date: day(b.billDate || b.createdAt), at: b.createdAt, label: `Bill ${b.billNumber}`, debit: b.total, credit: 0 })),
		...payments.map((p) => ({
			type: "payment" as const,
			id: p.id,
			date: p.date,
			at: p.createdAt,
			label: `Payment · ${PAYMENT_MODE_LABEL[p.mode] ?? p.mode}`,
			note: p.note,
			debit: 0,
			credit: p.amount,
		})),
	].sort((a, b) => a.date.localeCompare(b.date) || a.at.localeCompare(b.at));

	let balance = 0;
	const entries: LedgerEntry[] = lines.map((l) => {
		balance = round2(balance + l.debit - l.credit);
		return { type: l.type, id: l.id, date: l.date, label: l.label, note: "note" in l ? l.note : undefined, debit: l.debit, credit: l.credit, balance };
	});

	const billed = round2(bills.reduce((s, b) => s + b.total, 0));
	const paid = round2(payments.reduce((s, p) => s + p.amount, 0));
	return { entries: entries.reverse(), billed, paid, balance: round2(billed - paid), bills, payments };
}
