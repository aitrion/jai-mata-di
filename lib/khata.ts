/** Khata (ledger) labels and date helpers, safe to use in the browser (no database code here). */

/** What the admin can add by hand: an amount the shop owes (udhaar), or money received from it. */
export const KHATA_KINDS = ["due", "payment"] as const;
export type KhataKind = (typeof KHATA_KINDS)[number];

export const PAYMENT_MODES = ["cash", "upi", "bank", "cheque", "other"] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

export const PAYMENT_MODE_LABEL: Record<PaymentMode, string> = {
	cash: "Cash",
	upi: "UPI",
	bank: "Bank transfer",
	cheque: "Cheque",
	other: "Other",
};

/** Hindi display names for the payment modes (the stored value stays the English key). */
export const PAYMENT_MODE_LABEL_HI: Record<PaymentMode, string> = {
	cash: "नकद",
	upi: "UPI",
	bank: "बैंक ट्रांसफ़र",
	cheque: "चेक",
	other: "अन्य",
};

/** The shop is in India: show every date and time in IST, on the server and in the browser alike. */
export const TIME_ZONE = "Asia/Kolkata";

/** YYYY-MM-DD of an instant, in IST. */
export const istDay = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: TIME_ZONE });

/** "2026-12-14" or an ISO time → "14 Dec 2026" */
export function formatDay(value: string): string {
	const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00+05:30` : value);
	return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: TIME_ZONE });
}

/** ISO time → "3:45 pm" (IST) */
export function formatTime(iso: string): string {
	const d = new Date(iso);
	return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: TIME_ZONE });
}

/** ISO time → value for <input type="datetime-local"> in IST, e.g. "2026-12-14T15:45". */
export function toLocalInput(iso: string): string {
	const d = new Date(iso);
	const parts = Object.fromEntries(
		new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
			.formatToParts(d)
			.map((p) => [p.type, p.value]),
	);
	return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** "2026-12-14T15:45" typed in IST → ISO time. */
export const fromLocalInput = (value: string) => new Date(`${value}:00+05:30`).toISOString();
