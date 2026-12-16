/**
 * "Make bills": a shop's own billing for its customers, ported from the Billing_System app.
 *
 * Nothing here touches the database or Jai Mata Di's stock. Products are typed in by hand and every
 * bill is kept only in this browser (localStorage), separately for each shop, so it exists only on
 * the phone or computer where it was made. Clearing the browser data removes the bills.
 *
 * Safe to use in the browser only where noted (storage); the maths and checks run anywhere.
 */
import { TIME_ZONE, istDay } from "./khata";

/* --------------------------------- types --------------------------------- */

export type DiscountType = "fixed" | "percentage";

export type ShopBillProduct = { id: string; name: string; quantity: number; price: number };

/** The shop printed at the top of the bill, copied onto each bill when it is first made. */
export type ShopDetails = { shopName: string; shopAddress: string; shopMobile: string; shopEmail: string; gstNumber: string };

export type ShopBillCustomer = { name: string; mobile: string; address: string };

export type ShopBill = {
	id: string;
	invoiceNumber: string;
	createdAt: string;
	shopDetails: ShopDetails;
	customer: ShopBillCustomer;
	products: ShopBillProduct[];
	subtotal: number;
	/** Discount in rupees. */
	discount: number;
	discountType: DiscountType;
	/** What was typed: rupees, or a percentage. */
	discountValue: number;
	grandTotal: number;
};

/** A product row while it is being typed (numbers may be "" while the box is empty). */
export type DraftProduct = { id: string; name: string; quantity: number | string; price: number | string };

/* --------------------------------- maths --------------------------------- */

export function roundMoney(value: unknown): number {
	return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}

export function calculateProductTotal(quantity: unknown, price: unknown): number {
	return roundMoney(Math.max(0, Number(quantity) || 0) * Math.max(0, Number(price) || 0));
}

/** Subtotal, discount in rupees (never more than the subtotal, never over 100%), grand total and total quantity. */
export function calculateBill(products: Pick<DraftProduct, "quantity" | "price">[], discount: unknown = 0, discountType: DiscountType = "fixed") {
	const subtotal = roundMoney(products.reduce((sum, p) => sum + calculateProductTotal(p.quantity, p.price), 0));
	const value = Math.max(0, roundMoney(discount));
	const safeDiscount = discountType === "percentage" ? roundMoney((subtotal * Math.min(value, 100)) / 100) : Math.min(value, subtotal);
	return {
		subtotal,
		discount: safeDiscount,
		grandTotal: roundMoney(subtotal - safeDiscount),
		totalQuantity: roundMoney(products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0)),
	};
}

/** Today's sales: bills made today (India time), each bill counted once. */
export function calculateTodaySales(bills: ShopBill[], now = new Date()): number {
	const today = istDay(now.toISOString());
	const seen = new Set<string>();
	return roundMoney(
		bills.reduce((sum, bill) => {
			if (billDay(bill) !== today) return sum;
			const identity = bill.id || bill.invoiceNumber;
			if (identity && seen.has(identity)) return sum;
			if (identity) seen.add(identity);
			const total = Number(bill.grandTotal);
			return sum + (Number.isFinite(total) ? total : 0);
		}, 0),
	);
}

/* ------------------------------ invoice number ------------------------------ */

/** BILL-2026-0001, BILL-2026-0002…: the first number of this year not used yet. */
export function generateInvoiceNumber(bills: Pick<ShopBill, "invoiceNumber">[], now = new Date()): string {
	const year = Number(new Intl.DateTimeFormat("en-IN", { year: "numeric", timeZone: TIME_ZONE }).format(now));
	const used = new Set(bills.map((b) => b.invoiceNumber));
	let sequence = 1;
	while (used.has(`BILL-${year}-${String(sequence).padStart(4, "0")}`)) sequence += 1;
	return `BILL-${year}-${String(sequence).padStart(4, "0")}`;
}

/* --------------------------------- checks --------------------------------- */

export type Errors = Record<string, string | undefined>;

export const MSG = {
	name: "Customer name is required.",
	mobileRequired: "Mobile number is required.",
	mobile: "Mobile number must contain exactly 10 digits.",
	products: "Add at least one product.",
	productName: "Product name is required.",
	quantity: "Quantity cannot be zero or negative.",
	price: "Price cannot be negative.",
	discountPercent: "Percentage discount cannot exceed 100%.",
	discountFixed: "Fixed discount cannot exceed the subtotal.",
} as const;

export function validateCustomer(customer: ShopBillCustomer): Errors {
	const errors: Errors = {};
	if (!customer.name?.trim()) errors.name = MSG.name;
	if (!customer.mobile?.trim()) errors.mobile = MSG.mobileRequired;
	else if (!/^\d{10}$/.test(customer.mobile)) errors.mobile = MSG.mobile;
	return errors;
}

export function validateProducts(products: DraftProduct[]): Errors {
	const errors: Errors = {};
	if (!products.length) {
		errors.products = MSG.products;
		return errors;
	}
	for (const p of products) {
		if (!String(p.name ?? "").trim()) errors[`name-${p.id}`] = MSG.productName;
		const quantity = Number(p.quantity);
		const price = Number(p.price);
		if (p.quantity === "" || !Number.isFinite(quantity) || quantity <= 0) errors[`quantity-${p.id}`] = MSG.quantity;
		if (!Number.isFinite(price) || price < 0) errors[`price-${p.id}`] = MSG.price;
	}
	return errors;
}

/** The first product name used twice on the bill (case and spaces ignored), if any. */
export function duplicateProductName(products: DraftProduct[]): string | null {
	const names = products.map((p) => String(p.name ?? "").trim().toLowerCase());
	const i = names.findIndex((n, idx) => n && names.indexOf(n) !== idx);
	return i === -1 ? null : String(products[i].name).trim();
}

export function validateDiscount(discount: unknown, discountType: DiscountType, subtotal: number): string | undefined {
	const value = Number(discount) || 0;
	if (discountType === "percentage" && value > 100) return MSG.discountPercent;
	if (discountType === "fixed" && value > subtotal) return MSG.discountFixed;
	return undefined;
}

export const hasErrors = (errors: Errors) => Object.values(errors).some(Boolean);

/* ---------------------------------- dates ---------------------------------- */

/** YYYY-MM-DD the bill was made, India time. */
export const billDay = (bill: Pick<ShopBill, "createdAt">) => {
	const d = new Date(bill.createdAt);
	return Number.isNaN(d.getTime()) ? "" : istDay(bill.createdAt);
};

/** "16/12/2026, 3:45 pm" style, India time (as Billing_System shows it). */
export function formatBillDate(iso: string): string {
	const d = new Date(iso);
	return Number.isNaN(d.getTime())
		? String(iso ?? "")
		: d.toLocaleString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: TIME_ZONE });
}

/* ---------------------------- storage (browser) ---------------------------- */

const KEY_PREFIX = "jmd_shop_bills_v1:";
const CHANGE_EVENT = "jmd-shop-bills-changed";
const EMPTY: ShopBill[] = [];

const storageKey = (shopId: string) => `${KEY_PREFIX}${shopId}`;

function readRaw(shopId: string): string | null {
	try {
		return localStorage.getItem(storageKey(shopId));
	} catch {
		return null;
	}
}

// One parsed list per raw string, so React sees the same array until the bills really change.
let cache: { key: string; raw: string | null; bills: ShopBill[] } | null = null;

/** This shop's bills in this browser, newest saved first. */
export function getShopBills(shopId: string): ShopBill[] {
	if (typeof window === "undefined") return EMPTY;
	const raw = readRaw(shopId);
	if (cache && cache.key === shopId && cache.raw === raw) return cache.bills;
	let bills: ShopBill[] = EMPTY;
	try {
		const parsed = raw ? JSON.parse(raw) : [];
		bills = Array.isArray(parsed) ? parsed.filter((b) => b && typeof b === "object" && Array.isArray(b.products) && b.customer) : EMPTY;
	} catch {
		bills = EMPTY;
	}
	cache = { key: shopId, raw, bills };
	return bills;
}

function write(shopId: string, bills: ShopBill[]) {
	localStorage.setItem(storageKey(shopId), JSON.stringify(bills));
	window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Saves a new bill, or replaces the saved bill with the same id (it moves to the top). Throws when storage is full. */
export function saveShopBill(shopId: string, bill: ShopBill) {
	write(shopId, [bill, ...getShopBills(shopId).filter((b) => b.id !== bill.id)]);
}

export function deleteShopBill(shopId: string, id: string) {
	write(shopId, getShopBills(shopId).filter((b) => b.id !== id));
}

/** Calls back when this tab or another tab changes the saved bills. */
export function subscribeShopBills(onChange: () => void): () => void {
	window.addEventListener(CHANGE_EVENT, onChange);
	window.addEventListener("storage", onChange);
	return () => {
		window.removeEventListener(CHANGE_EVENT, onChange);
		window.removeEventListener("storage", onChange);
	};
}

export const newId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
