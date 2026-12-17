/**
 * Shared bill maths, used by the bill generator UI and the bills API so the
 * numbers shown on screen are exactly the numbers that get stored.
 */

export type BillLine = {
	productId: string; // "" for a custom (non-catalogue) item
	productName: string;
	hsnCode: string;
	/** Printed MRP per unit, shown on the bill for reference (older bills have none). */
	mrp?: number;
	/** Batch number printed on the bill (older bills have none). */
	batchNo?: string;
	/** Expiry month, "YYYY-MM", printed as "MM/YY" (older bills have none). */
	expiry?: string;
	/** Units charged for: the amount is qty × rate. */
	qty: number;
	/** Extra units given free ("10+2": 2 free). Not charged, but they leave stock. Older bills have none. */
	free?: number;
	rate: number;
	amount: number;
};

/** Units that leave stock for a line: charged plus free. */
export const lineUnits = (i: Pick<BillLine, "qty" | "free">) => (Number(i.qty) || 0) + (Number(i.free) || 0);

/** "YYYY-MM" (or a full date "YYYY-MM-DD") → "YYYY-MM"; "" when it isn't a month. */
export function toExpiryMonth(value: unknown): string {
	const m = /^(\d{4})-(0[1-9]|1[0-2])(?:-\d{2})?$/.exec(String(value ?? "").trim());
	return m ? `${m[1]}-${m[2]}` : "";
}

/** "2027-09" → "09/27", as printed on medicine strips and bills. "" when not set. */
export function expiryLabel(value: unknown): string {
	const m = toExpiryMonth(value);
	return m ? `${m.slice(5, 7)}/${m.slice(2, 4)}` : "";
}

/** What is typed in the bill's Exp box: "0927", "09/27" or "09/2027" → "2027-09"; "" until complete. */
export function parseExpiryInput(text: string): string {
	const d = text.replace(/\D/g, "");
	if (d.length !== 4 && d.length !== 6) return "";
	const year = d.length === 4 ? `20${d.slice(2)}` : d.slice(2);
	return toExpiryMonth(`${year}-${d.slice(0, 2)}`);
}

/** "10+2" when some units are free, otherwise just "10". */
export const qtyLabel = (i: Pick<BillLine, "qty" | "free">) => (Number(i.free) > 0 ? `${i.qty}+${i.free}` : String(i.qty));

export type DiscountType = "amount" | "percent";
export type Discount = { type: DiscountType; value: number };
export const NO_DISCOUNT: Discount = { type: "amount", value: 0 };

export type BillTotals = {
	subtotal: number;
	gstAmount: number;
	/** Subtotal + GST, before any discount. */
	grossTotal: number;
	/** Rupees taken off the gross total. */
	discountAmount: number;
	/** Amount payable (gross total minus discount). */
	total: number;
};

/** Quick-pick GST rates shown in the UI. Any other rate can still be typed. */
export const GST_PRESETS = [0, 5, 18] as const;
export const DEFAULT_GST_RATE = 18;

export function round2(n: number): number {
	return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function lineAmount(qty: number, rate: number): number {
	return round2((Number(qty) || 0) * (Number(rate) || 0));
}

/**
 * Discount is taken off the final total (after GST), so "₹10 off a ₹100 bill" means ₹90 payable.
 * GST is still calculated on the full item value.
 */
export function computeTotals(items: Pick<BillLine, "qty" | "rate">[], gstRate: number, discount: Discount = NO_DISCOUNT): BillTotals {
	const subtotal = round2(items.reduce((sum, i) => sum + lineAmount(i.qty, i.rate), 0));
	const rate = Number.isFinite(gstRate) ? gstRate : 0;
	// Worked out as two equal halves (CGST + SGST), so the two lines on the bill always match.
	const gstAmount = round2(round2((subtotal * rate) / 200) * 2);
	const grossTotal = round2(subtotal + gstAmount);
	const discountAmount = discountToAmount(discount, grossTotal);
	return { subtotal, gstAmount, grossTotal, discountAmount, total: round2(grossTotal - discountAmount) };
}

/** Seller's GST state code when the seller's GSTIN isn't known: Bihar (10GZAPK5843L1ZB). */
export const SELLER_STATE_CODE = "10";

/** The state code of a GSTIN (its first two digits), if it looks like one. */
const stateCode = (gstin?: string | null) => /^(\d{2})[A-Z0-9]{13}$/i.exec(String(gstin ?? "").trim())?.[1];

export type GstLine = { label: string; amount: number };

const rateLabel = (n: number) => String(round2(n));

/**
 * The tax lines printed on a bill. A sale within the seller's state splits the GST half-and-half
 * into CGST + SGST; when the buyer's GSTIN is from another state it is a single IGST line.
 */
export function gstBreakup(gstRate: number, gstAmount: number, customerGST?: string | null, sellerGST?: string | null): GstLine[] {
	const rate = Number(gstRate) || 0;
	const amount = Number(gstAmount) || 0;
	const buyerState = stateCode(customerGST);
	const sellerState = stateCode(sellerGST) ?? SELLER_STATE_CODE;
	if (buyerState && buyerState !== sellerState) {
		return [{ label: `IGST (${rateLabel(rate)}%)`, amount }];
	}
	const cgst = round2(amount / 2);
	return [
		{ label: `CGST (${rateLabel(rate / 2)}%)`, amount: cgst },
		{ label: `SGST (${rateLabel(rate / 2)}%)`, amount: round2(amount - cgst) },
	];
}

/** Converts a discount to rupees, never more than the bill itself. */
export function discountToAmount(discount: Discount | undefined, grossTotal: number): number {
	if (!discount || !(discount.value > 0) || !(grossTotal > 0)) return 0;
	const raw = discount.type === "percent" ? (grossTotal * Math.min(discount.value, 100)) / 100 : discount.value;
	return round2(Math.min(raw, grossTotal));
}

/** Validates an untrusted discount (e.g. from a request body). */
export function sanitizeDiscount(type: unknown, value: unknown): Discount {
	const v = Number(value);
	if (!Number.isFinite(v) || v <= 0) return NO_DISCOUNT;
	return type === "percent" ? { type: "percent", value: Math.min(round2(v), 100) } : { type: "amount", value: round2(v) };
}

/** Validates untrusted item input (e.g. a request body) and recomputes each amount. */
export function sanitizeLines(raw: unknown): BillLine[] {
	if (!Array.isArray(raw)) return [];
	const lines: BillLine[] = [];
	for (const r of raw) {
		if (!r || typeof r !== "object") continue;
		const item = r as Record<string, unknown>;
		const productName = String(item.productName ?? "").trim();
		const qty = Number(item.qty);
		const rate = Number(item.rate);
		if (!productName || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(rate) || rate < 0) continue;
		const roundedRate = round2(rate);
		const mrp = Number(item.mrp);
		const free = Number(item.free);
		const batchNo = typeof item.batchNo === "string" ? item.batchNo.trim().slice(0, 40) : "";
		const expiry = toExpiryMonth(item.expiry);
		lines.push({
			productId: String(item.productId ?? ""),
			productName,
			hsnCode: String(item.hsnCode ?? "").trim() || "N/A",
			...(Number.isFinite(mrp) && mrp > 0 ? { mrp: round2(mrp) } : {}),
			...(batchNo ? { batchNo } : {}),
			...(expiry ? { expiry } : {}),
			qty,
			...(Number.isInteger(free) && free > 0 ? { free } : {}),
			rate: roundedRate,
			amount: lineAmount(qty, roundedRate),
		});
	}
	return lines;
}

export function sanitizeGstRate(raw: unknown): number {
	const n = Number(raw);
	return Number.isFinite(n) && n >= 0 && n <= 100 ? n : DEFAULT_GST_RATE;
}

const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatINR(n: number): string {
	return INR.format(Number.isFinite(n) ? n : 0);
}

/** Amount in words, Indian numbering (lakh / crore). */
export function amountInWords(amount: number): string {
	const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
	const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

	const belowThousand = (n: number): string => {
		const parts: string[] = [];
		if (n >= 100) {
			parts.push(`${ones[Math.floor(n / 100)]} Hundred`);
			n %= 100;
		}
		if (n >= 20) {
			parts.push(tens[Math.floor(n / 10)]);
			n %= 10;
		}
		if (n > 0) parts.push(ones[n]);
		return parts.join(" ");
	};

	const toWords = (n: number): string => {
		if (n === 0) return "Zero";
		const parts: string[] = [];
		const crore = Math.floor(n / 1_00_00_000);
		if (crore) parts.push(`${toWords(crore)} Crore`);
		n %= 1_00_00_000;
		const lakh = Math.floor(n / 1_00_000);
		if (lakh) parts.push(`${belowThousand(lakh)} Lakh`);
		n %= 1_00_000;
		const thousand = Math.floor(n / 1000);
		if (thousand) parts.push(`${belowThousand(thousand)} Thousand`);
		n %= 1000;
		if (n) parts.push(belowThousand(n));
		return parts.join(" ");
	};

	// Work in whole paise so floating-point noise can't produce "100 paise".
	const totalPaise = Math.round(Math.abs(Number(amount) || 0) * 100);
	const rupees = Math.floor(totalPaise / 100);
	const paise = totalPaise % 100;

	let words = `${toWords(rupees)} Rupees`;
	if (paise) words += ` and ${toWords(paise)} Paise`;
	return `${words} Only`;
}

/** Turns a typed phone number into a wa.me number (adds India's 91 to 10-digit numbers). */
export function toWhatsAppNumber(phone: string): string {
	const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
	return digits.length === 10 ? `91${digits}` : digits;
}

export function generateBillNumber(date = new Date()): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, "0");
	const rand = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
	return `BILL-${y}${m}-${rand}`;
}
