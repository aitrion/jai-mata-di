"use client";

import { ReactNode, useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Product, Shop } from "@/lib/types";
import BillPreview from "@/components/BillPreview";
import AccessDenied from "@/components/admin/AccessDenied";
import SearchCombobox from "@/components/bills/SearchCombobox";
import BillItemsEditor, { DraftItem } from "@/components/bills/BillItemsEditor";
import { useToast } from "@/components/microcopy/Toast";
import { useInvoicePdf } from "@/components/bills/useInvoicePdf";
import { AddCustomerModal, AddProductModal } from "@/components/bills/QuickAddModals";
import DiscountEditor from "@/components/bills/DiscountEditor";
import type { BusinessProfile } from "@/lib/business";
import {
	DEFAULT_GST_RATE,
	Discount,
	NO_DISCOUNT,
	GST_PRESETS,
	amountInWords,
	computeTotals,
	formatINR,
	generateBillNumber,
	gstBreakup,
	lineAmount,
	qtyLabel,
	toExpiryMonth,
} from "@/lib/billing";

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

type Customer = { name: string; phone: string; address: string; gst: string };

type FormState = {
	ready: boolean;
	restored: boolean;
	billNumber: string;
	billDate: string;
	customer: Customer;
	linkedShop: { id: string; name: string } | null;
	items: DraftItem[];
	gstRate: number;
	discount: Discount;
	savedId: string | null;
	savedSnapshot: string | null;
	/** The customer order this bill is made from, if any ("Make bill" on the Orders page). */
	order?: { id: string; ref: string } | null;
};

/** What /api/admin/orders/[id]/bill-draft returns. */
type OrderDraft = {
	orderId: string;
	orderRef: string;
	bill: { id: string; billNumber: string } | null;
	shop: Shop;
	items: { productId: string; productName: string; hsnCode: string; batchNo?: string; expiry?: string; mrp?: number; qty: number; rate: number; stock?: number }[];
};

type Action =
	| { type: "init"; draft: FormState | null; billNumber: string; billDate: string }
	| { type: "fromOrder"; order: OrderDraft; billNumber: string; billDate: string }
	| { type: "meta"; patch: Partial<Pick<FormState, "billNumber" | "billDate">> }
	| { type: "customer"; patch: Partial<Customer> }
	| { type: "linkShop"; shop: Shop }
	| { type: "unlinkShop" }
	| { type: "addProduct"; product: Product; key: string }
	| { type: "addCustom"; name: string; key: string }
	| { type: "updateItem"; key: string; patch: Partial<DraftItem> }
	| { type: "fillMrp"; productId: string; mrp: number }
	| { type: "removeItem"; key: string }
	| { type: "gst"; rate: number }
	| { type: "discount"; discount: Discount }
	| { type: "saved"; id: string; snapshot: string; billNumber: string }
	| { type: "dismissRestored" }
	| { type: "reset"; billNumber: string; billDate: string };

const DRAFT_KEY = "jmd-bill-draft-v1";
const EMPTY_CUSTOMER: Customer = { name: "", phone: "", address: "", gst: "" };

const newKey = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const today = () => {
	const d = new Date();
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function blankState(billNumber: string, billDate: string): FormState {
	return {
		ready: true,
		restored: false,
		billNumber,
		billDate,
		customer: EMPTY_CUSTOMER,
		linkedShop: null,
		items: [],
		gstRate: DEFAULT_GST_RATE,
		discount: NO_DISCOUNT,
		savedId: null,
		savedSnapshot: null,
	};
}

function reducer(state: FormState, action: Action): FormState {
	switch (action.type) {
		case "init":
			return action.draft
				? { ...action.draft, discount: action.draft.discount ?? NO_DISCOUNT, ready: true, restored: true }
				: blankState(action.billNumber, action.billDate);
		case "fromOrder": {
			const o = action.order;
			return {
				...blankState(action.billNumber, action.billDate),
				linkedShop: { id: o.shop.id, name: o.shop.name },
				customer: { name: o.shop.name, phone: o.shop.phone || "", address: o.shop.address || "", gst: o.shop.gst_number || "" },
				items: o.items.map((i) => ({ key: newKey(), productId: i.productId, productName: i.productName, hsnCode: i.hsnCode, batchNo: i.batchNo, expiry: i.expiry, mrp: i.mrp, qty: i.qty, rate: i.rate, amount: 0, stock: i.stock })),
				order: { id: o.orderId, ref: o.orderRef },
			};
		}
		case "meta":
			return { ...state, ...action.patch };
		case "customer":
			return { ...state, customer: { ...state.customer, ...action.patch } };
		case "linkShop":
			return {
				...state,
				linkedShop: { id: action.shop.id, name: action.shop.name },
				customer: {
					name: action.shop.name,
					phone: action.shop.phone || "",
					address: action.shop.address || "",
					gst: action.shop.gst_number || "",
				},
			};
		case "unlinkShop":
			// A bill made from an order always belongs to that order's shop.
			return { ...state, linkedShop: null, customer: EMPTY_CUSTOMER, order: null };
		case "addProduct": {
			const p = action.product;
			const existing = state.items.find((i) => !i.custom && i.productId === p.id);
			if (existing) {
				return {
					...state,
					items: state.items.map((i) => (i.key === existing.key ? { ...i, qty: (i.qty || 0) + 1 } : i)),
				};
			}
			const item: DraftItem = {
				key: action.key,
				productId: p.id,
				productName: p.pack_size ? `${p.name} (${p.pack_size})` : p.name,
				hsnCode: p.hsn_code || "N/A",
				batchNo: p.batch_no?.trim() || undefined,
				expiry: toExpiryMonth(p.expiry_date) || undefined,
				mrp: p.mrp > 0 ? p.mrp : undefined,
				qty: Math.max(1, p.min_order_qty || 1),
				rate: p.wholesale_price,
				amount: 0,
				stock: p.stock,
			};
			return { ...state, items: [...state.items, item] };
		}
		case "addCustom":
			return {
				...state,
				items: [
					...state.items,
					{ key: action.key, productId: "", productName: action.name, hsnCode: "N/A", qty: 1, rate: 0, amount: 0, custom: true },
				],
			};
		case "updateItem":
			return { ...state, items: state.items.map((i) => (i.key === action.key ? { ...i, ...action.patch } : i)) };
		case "fillMrp":
			return {
				...state,
				items: state.items.map((i) => (i.productId === action.productId && !(Number(i.mrp) > 0) ? { ...i, mrp: action.mrp } : i)),
			};
		case "removeItem":
			return { ...state, items: state.items.filter((i) => i.key !== action.key) };
		case "discount":
			return { ...state, discount: action.discount };
		case "gst":
			return { ...state, gstRate: action.rate };
		case "saved":
			return { ...state, savedId: action.id, savedSnapshot: action.snapshot, billNumber: action.billNumber };
		case "dismissRestored":
			return { ...state, restored: false };
		case "reset":
			return blankState(action.billNumber, action.billDate);
	}
}

function toPayload(s: FormState) {
	return {
		billNumber: s.billNumber.trim(),
		billDate: s.billDate,
		customerName: s.customer.name.trim(),
		customerPhone: s.customer.phone.trim(),
		customerAddress: s.customer.address.trim(),
		customerGST: s.customer.gst.trim(),
		shopId: s.linkedShop?.id ?? "",
		...(s.order ? { orderId: s.order.id } : {}),
		gstRate: s.gstRate,
		discountType: s.discount.type,
		discountValue: s.discount.value,
		items: s.items.map((i) => ({
			productId: i.productId,
			productName: i.productName.trim(),
			hsnCode: i.hsnCode.trim() || "N/A",
			mrp: i.mrp && i.mrp > 0 ? i.mrp : undefined,
			batchNo: i.batchNo?.trim() || undefined,
			expiry: i.expiry || undefined,
			qty: i.qty,
			free: i.free && i.free > 0 ? i.free : undefined,
			rate: i.rate,
			amount: lineAmount(i.qty, i.rate),
		})),
	};
}

type SaveState = "idle" | "saving" | "saved" | "error";

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function BillGeneratorPage() {
	const router = useRouter();
	const { notify } = useToast();
	const notifyRef = useRef(notify);
	useEffect(() => {
		notifyRef.current = notify;
	}, [notify]);
	const [state, dispatch] = useReducer(reducer, null, () => ({ ...blankState("", ""), ready: false }));
	const [view, setView] = useState<"edit" | "preview">("edit");
	const [saveState, setSaveState] = useState<SaveState>("idle");
	const [showErrors, setShowErrors] = useState(false);
	const [unauthorized, setUnauthorized] = useState(false);
	const productInputRef = useRef<HTMLInputElement>(null);
	const [highlightKey, setHighlightKey] = useState<string | null>(null);
	const [quickAdd, setQuickAdd] = useState<{ type: "customer" | "product"; query: string } | null>(null);

	/** Opens the "add new customer / product" pop-up from a search box's footer. */
	const openQuickAdd = (type: "customer" | "product", query: string, closeList: () => void) => {
		closeList();
		(document.activeElement as HTMLElement | null)?.blur();
		setQuickAdd({ type, query });
	};

	// After adding an item, bring it into view and flash it so it's obvious what changed.
	useEffect(() => {
		if (!highlightKey) return;
		const row = document.querySelector<HTMLElement>(`[data-item-key="${highlightKey}"]`);
		row?.scrollIntoView({ behavior: "smooth", block: "center" });
		const t = setTimeout(() => setHighlightKey(null), 1800);
		return () => clearTimeout(t);
	}, [highlightKey]);

	const addProduct = (product: Product) => {
		const existing = state.items.find((i) => !i.custom && i.productId === product.id);
		const key = existing?.key ?? newKey();
		dispatch({ type: "addProduct", product, key });
		setHighlightKey(key);
		notify(existing ? `${product.name}: qty now ${existing.qty + 1}` : `Added ${product.name}`);
	};

	const addCustomItem = (name: string) => {
		const key = newKey();
		dispatch({ type: "addCustom", name, key });
		setHighlightKey(key);
	};

	const openProductSearch = () => {
		const input = productInputRef.current;
		if (!input) return;
		input.blur(); // re-focusing re-opens the list even if it was just closed
		input.focus();
	};

	// Restore an unfinished bill (or start a fresh one) once we're in the browser.
	useEffect(() => {
		let draft: FormState | null = null;
		try {
			const raw = localStorage.getItem(DRAFT_KEY);
			const parsed = raw ? (JSON.parse(raw) as FormState) : null;
			if (parsed && Array.isArray(parsed.items) && (parsed.items.length > 0 || parsed.customer?.name)) draft = parsed;
		} catch {
			/* ignore a corrupt draft */
		}
		// "Make bill" on the Orders page: start this bill from the customer's order.
		const orderId = new URLSearchParams(window.location.search).get("order");
		if (!orderId) {
			dispatch({ type: "init", draft, billNumber: generateBillNumber(), billDate: today() });
			return;
		}
		window.history.replaceState(null, "", window.location.pathname); // a refresh restores the draft instead
		fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/bill-draft`)
			.then(async (res) => {
				const data = await res.json().catch(() => ({}));
				if (!res.ok) throw new Error(data.error || "Couldn't load the order");
				return data as OrderDraft;
			})
			.then((order) => {
				if (order.bill) throw new Error(`Order #${order.orderRef} already has bill ${order.bill.billNumber}`);
				const unsaved = draft && !draft.savedId && draft.items.length > 0 && draft.order?.id !== order.orderId;
				if (unsaved && !window.confirm(`You have an unsaved bill. Replace it with order #${order.orderRef}?`)) {
					dispatch({ type: "init", draft, billNumber: generateBillNumber(), billDate: today() });
					return;
				}
				dispatch({ type: "fromOrder", order, billNumber: generateBillNumber(), billDate: today() });
				notifyRef.current(`Bill started from order #${order.orderRef}. Check the items and save.`);
			})
			.catch((e: Error) => {
				notifyRef.current(e.message);
				dispatch({ type: "init", draft, billNumber: generateBillNumber(), billDate: today() });
			});
	}, []);

	// Catalogue items without an MRP (e.g. a draft started before the MRP column existed):
	// look the MRP up from the product once, so it shows on the bill instead of "—".
	const mrpLookedUp = useRef(new Set<string>());
	useEffect(() => {
		if (!state.ready) return;
		const ids = [...new Set(state.items.filter((i) => i.productId && !(Number(i.mrp) > 0)).map((i) => i.productId))].filter(
			(id) => !mrpLookedUp.current.has(id),
		);
		for (const id of ids) {
			mrpLookedUp.current.add(id);
			fetch(`/api/admin/products/${encodeURIComponent(id)}?lite=1`)
				.then((res) => (res.ok ? res.json() : null))
				.then((p: Product | null) => {
					if (Number(p?.mrp) > 0) dispatch({ type: "fillMrp", productId: id, mrp: Number(p!.mrp) });
				})
				.catch(() => undefined);
		}
	}, [state.ready, state.items]);

	// Autosave the draft so a refresh or a dropped connection never loses work.
	useEffect(() => {
		if (!state.ready) return;
		try {
			localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
		} catch {
			/* storage full or disabled */
		}
	}, [state]);

	// Admin check (the APIs reject non-admins; show a clear message instead of empty pickers).
	useEffect(() => {
		fetch("/api/admin/shops?pageSize=10")
			.then((res) => setUnauthorized(res.status === 401))
			.catch(() => {});
	}, []);

	// The business details from Settings, printed as the seller (the server saves the same copy on the bill).
	const [business, setBusiness] = useState<BusinessProfile | null>(null);
	useEffect(() => {
		fetch("/api/admin/settings/business")
			.then((res) => (res.ok ? res.json() : null))
			.then((data) => data && setBusiness(data))
			.catch(() => {});
	}, []);

	const totals = useMemo(() => computeTotals(state.items, state.gstRate, state.discount), [state.items, state.gstRate, state.discount]);
	const payload = useMemo(() => toPayload(state), [state]);
	const snapshot = useMemo(() => JSON.stringify(payload), [payload]);
	const isDirty = snapshot !== state.savedSnapshot;
	const totalQty = qtyLabel({
		qty: state.items.reduce((s, i) => s + (i.qty || 0), 0),
		free: state.items.reduce((s, i) => s + (i.free || 0), 0),
	});

	const errors = useMemo(() => {
		const c = state.customer;
		return {
			name: !c.name.trim() ? "Enter the customer or shop name" : "",
			phone: c.phone.replace(/\D/g, "").length < 10 ? "Enter a valid phone number" : "",
			address: !c.address.trim() ? "Enter the address" : "",
			billNumber: !state.billNumber.trim() ? "Bill number is required" : "",
			items:
				state.items.length === 0
					? "Add at least one item"
					: state.items.some((i) => !(i.qty > 0) || !i.productName.trim())
						? "Check item names and quantities"
						: "",
		};
	}, [state.customer, state.billNumber, state.items]);
	const customerDone = !errors.name && !errors.phone && !errors.address;
	const itemsDone = !errors.items;
	const isValid = customerDone && itemsDone && !errors.billNumber;

	/* ---------------- data loaders for the pickers ---------------- */

	const fetchShops = useCallback(async (q: string, signal: AbortSignal): Promise<Shop[]> => {
		const params = new URLSearchParams({ pageSize: "10" });
		if (q) params.set("search", q);
		const res = await fetch(`/api/admin/shops?${params}`, { signal });
		if (res.status === 401) setUnauthorized(true);
		if (!res.ok) throw new Error("Failed to load shops");
		return (await res.json()).items ?? [];
	}, []);

	const fetchProducts = useCallback(async (q: string, signal: AbortSignal): Promise<Product[]> => {
		const params = new URLSearchParams({ pageSize: "20", lite: "1" });
		if (q) params.set("search", q);
		const res = await fetch(`/api/admin/products?${params}`, { signal });
		if (res.status === 401) setUnauthorized(true);
		if (!res.ok) throw new Error("Failed to load products");
		return (await res.json()).items ?? [];
	}, []);

	/* ---------------- save / preview ---------------- */

	const saveBill = useCallback(async () => {
		setSaveState("saving");
		let body = payload;
		try {
			const send = (b: typeof payload) =>
				fetch(state.savedId ? `/api/admin/bills/${state.savedId}` : "/api/admin/bills", {
					method: state.savedId ? "PUT" : "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(b),
				});

			let res = await send(body);

			// A new bill whose auto-generated number is taken: pick a fresh number and retry once.
			if (res.status === 409 && !state.savedId) {
				const fresh = generateBillNumber();
				notify(`Bill no. ${body.billNumber} was already used, so it is now ${fresh}`);
				body = { ...body, billNumber: fresh };
				res = await send(body);
			}

			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.error || "Could not save the bill");
			}
			const saved = await res.json();
			dispatch({ type: "saved", id: saved.id, snapshot: JSON.stringify(body), billNumber: body.billNumber });
			setSaveState("saved");
		} catch (e) {
			setSaveState("error");
			notify((e as Error).message || "Could not save the bill");
		}
	}, [payload, state.savedId, notify]);

	const goToPreview = () => {
		if (!isValid) {
			setShowErrors(true);
			notify(errors.items && customerDone ? errors.items : "Please complete the highlighted fields");
			requestAnimationFrame(() => {
				const el = document.querySelector<HTMLElement>("[aria-invalid='true']");
				el?.scrollIntoView({ behavior: "smooth", block: "center" });
				el?.focus({ preventScroll: true });
			});
			return;
		}
		setView("preview");
		window.scrollTo({ top: 0, behavior: "smooth" });
		if (isDirty) void saveBill();
		else setSaveState("saved");
	};

	const startNewBill = () => {
		if (state.items.length > 0 && !state.savedId && !window.confirm("Discard this unsaved bill and start a new one?")) return;
		localStorage.removeItem(DRAFT_KEY);
		dispatch({ type: "reset", billNumber: generateBillNumber(), billDate: today() });
		setShowErrors(false);
		setSaveState("idle");
		setView("edit");
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const printBill = () => {
		const prev = document.title;
		document.title = `Invoice ${state.billNumber} - ${state.customer.name}`; // becomes the PDF file name
		window.addEventListener("afterprint", () => (document.title = prev), { once: true });
		window.print();
	};

	/* ---------------- render ---------------- */

	const billData = useMemo(() => ({ ...payload, customerGST: payload.customerGST || undefined, ...totals, seller: business }), [payload, totals, business]);
	const invoicePdf = useInvoicePdf(view === "preview" ? billData : null, notify);

	if (unauthorized) return <AccessDenied />;

	return (
		<div className="min-h-screen bg-linear-to-b from-slate-50 to-white pb-16">
			<div className="max-w-wrap container-px pt-6 sm:pt-8">
				{/* Page header */}
				<div className="mb-6 flex flex-wrap items-center gap-3 sm:mb-8">
					<button
						type="button"
						onClick={() => (view === "preview" ? setView("edit") : router.push("/admin"))}
						className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
						aria-label={view === "preview" ? "Back to editing" : "Back to admin"}
					>
						<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
							<path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
						</svg>
					</button>
					<div className="min-w-0 flex-1">
						<h1 className="font-bold tracking-tight text-slate-900" style={{ fontSize: "clamp(1.5rem, 2.5vw + 0.75rem, 2.125rem)", lineHeight: 1.15 }}>
							{view === "edit" ? "New bill" : "Bill preview"}
						</h1>
						<p className="mt-0.5 text-sm text-slate-500 sm:text-base">
							{view === "edit" ? "Pick a customer, add items, then preview, print or share." : "Send the PDF on WhatsApp, download it, or print it."}
						</p>
					</div>
					<Link
						href="/admin/bills/list"
						className="hidden h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 sm:inline-flex"
					>
						<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
							<path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
						</svg>
						All bills
					</Link>
				</div>

				{!state.ready ? (
					<LoadingSkeleton />
				) : view === "edit" ? (
					<>
						{state.order && !state.savedId && (
							<div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
								<span className="flex-1">
									This bill is for order <span className="font-mono font-semibold">#{state.order.ref}</span> of {state.linkedShop?.name}. Once saved, it replaces the order in their khata.
								</span>
							</div>
						)}
						{state.restored && !state.order && (
							<div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
								<span className="flex-1">We restored the bill you were working on earlier.</span>
								<button type="button" onClick={() => dispatch({ type: "dismissRestored" })} className="font-semibold hover:underline">
									Keep it
								</button>
								<button type="button" onClick={startNewBill} className="font-semibold text-sky-700 hover:underline">
									Start fresh
								</button>
							</div>
						)}

						<div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_24rem]">
							{/* ------------- Left: the form ------------- */}
							<div className="space-y-5 sm:space-y-6">
								{/* Bill no. & date */}
								<div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm min-[420px]:grid-cols-2 sm:p-5">
									<Field label="Bill number" error={showErrors ? errors.billNumber : ""}>
										<div className="relative">
											<input
												value={state.billNumber}
												onChange={(e) => dispatch({ type: "meta", patch: { billNumber: e.target.value } })}
												aria-invalid={showErrors && !!errors.billNumber}
												className={`${inputCls(showErrors && !!errors.billNumber)} pr-11 font-mono tracking-wide`}
											/>
											<button
												type="button"
												title="Generate a new number"
												aria-label="Generate a new bill number"
												onClick={() => dispatch({ type: "meta", patch: { billNumber: generateBillNumber() } })}
												className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-primary"
											>
												<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
													<path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
												</svg>
											</button>
										</div>
									</Field>
									<Field label="Bill date">
										<input
											type="date"
											value={state.billDate}
											onChange={(e) => dispatch({ type: "meta", patch: { billDate: e.target.value } })}
											className={inputCls(false)}
										/>
									</Field>
								</div>

								{/* Step 1: customer */}
								<Section step={1} title="Customer" hint="Search a saved shop, or type the details." done={customerDone}>
									{state.linkedShop ? (
										<div className="mb-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
											<Avatar name={state.linkedShop.name} />
											<div className="min-w-0 flex-1">
												<p className="truncate text-sm font-semibold text-emerald-900">{state.linkedShop.name}</p>
												<p className="text-xs text-emerald-700">Details filled from saved shop</p>
											</div>
											<button
												type="button"
												onClick={() => dispatch({ type: "unlinkShop" })}
												className="rounded-lg px-2.5 py-1.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
											>
												Change
											</button>
										</div>
									) : (
										<div className="mb-4">
											<SearchCombobox<Shop>
												label="Search saved shops"
												placeholder="Search shop by name, owner or phone…"
												fetchItems={fetchShops}
												getKey={(s) => s.id}
												emptyText="No saved customer found with that name or number."
onSelect={(shop) => dispatch({ type: "linkShop", shop })}
												footer={(q, close) => (
													<button
														type="button"
														onPointerDown={(e) => e.preventDefault()}
														onClick={() => openQuickAdd("customer", q, close)}
														className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-100"
													>
														<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold leading-none text-white shadow-sm">+</span>
														<span className="min-w-0">
															<span className="block truncate text-sm font-semibold text-primary">{q ? <>Add “{q}” as a new customer</> : "Add new customer"}</span>
															<span className="block text-xs text-slate-500">Save their details once, pick them on every bill</span>
														</span>
													</button>
												)}
												icon={
													<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
														<path strokeLinecap="round" strokeLinejoin="round" d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6" />
													</svg>
												}
												renderItem={(s) => (
													<div className="flex items-center gap-3">
														<Avatar name={s.name} />
														<div className="min-w-0 flex-1">
															<p className="truncate font-semibold text-slate-900">{s.name}</p>
															<p className="truncate text-xs text-slate-500">
																{[s.owner_name, s.phone, s.address].filter(Boolean).join(" · ")}
															</p>
														</div>
													</div>
												)}
											/>
										</div>
									)}

									<div className="grid gap-4 sm:grid-cols-2">
										<Field label="Customer / shop name" required error={showErrors ? errors.name : ""}>
											<input
												value={state.customer.name}
												onChange={(e) => dispatch({ type: "customer", patch: { name: e.target.value } })}
												placeholder="e.g. Shree Pharmacy"
												autoComplete="organization"
												aria-invalid={showErrors && !!errors.name}
												className={inputCls(showErrors && !!errors.name)}
											/>
										</Field>
										<Field label="Phone" required error={showErrors ? errors.phone : ""}>
											<input
												type="tel"
												inputMode="tel"
												value={state.customer.phone}
												onChange={(e) => dispatch({ type: "customer", patch: { phone: e.target.value } })}
												placeholder="10-digit mobile number"
												autoComplete="tel"
												aria-invalid={showErrors && !!errors.phone}
												className={inputCls(showErrors && !!errors.phone)}
											/>
										</Field>
										<Field label="Address" required error={showErrors ? errors.address : ""} className="sm:col-span-2">
											<textarea
												rows={2}
												value={state.customer.address}
												onChange={(e) => dispatch({ type: "customer", patch: { address: e.target.value } })}
												placeholder="Shop address, town, PIN"
												autoComplete="street-address"
												aria-invalid={showErrors && !!errors.address}
												className={`${inputCls(showErrors && !!errors.address)} h-auto resize-none py-3`}
											/>
										</Field>
										<Field label="GSTIN" hint="Optional">
											<input
												value={state.customer.gst}
												onChange={(e) => dispatch({ type: "customer", patch: { gst: e.target.value.toUpperCase() } })}
												placeholder="e.g. 10ABCDE1234F1Z5"
												maxLength={15}
												className={`${inputCls(false)} font-mono uppercase tracking-wide placeholder:font-sans placeholder:normal-case placeholder:tracking-normal`}
											/>
										</Field>
									</div>
								</Section>

								{/* Step 2: items */}
								<Section
									step={2}
									title="Items"
									hint="Tap Add item or search, then tap a product. It appears in the bill below."
									done={itemsDone}
									badge={state.items.length > 0 ? `${state.items.length} item${state.items.length > 1 ? "s" : ""} · ${totalQty} qty` : undefined}
								>
									<div className="mb-4">
											<SearchCombobox<Product>
												trailing={
													<button
														type="button"
														onPointerDown={(e) => e.preventDefault()}
														onClick={openProductSearch}
														className="btn btn-primary h-12 min-h-0 shrink-0 px-4 sm:px-5"
													>
														<span className="text-xl leading-none">+</span>
														<span>
															Add<span className="hidden min-[420px]:inline"> item</span>
														</span>
													</button>
												}
												inputRef={productInputRef}
												label="Search products"
												placeholder="Search product, brand or company…"
												fetchItems={fetchProducts}
												getKey={(p) => p.id}
												emptyText="No product found"
												onSelect={addProduct}
												renderItem={(p, active) => {
													const inBill = state.items.find((i) => !i.custom && i.productId === p.id);
													return (
														<div className="flex items-center gap-3">
															<div className="min-w-0 flex-1">
																<p className="truncate font-semibold text-slate-900">{p.name}</p>
																<p className="truncate text-xs text-slate-500">
																	{[p.brand, p.pack_size, p.hsn_code && `HSN ${p.hsn_code}`].filter(Boolean).join(" · ")}
																</p>
															</div>
															<div className="shrink-0 text-right">
																<p className="font-semibold tabular-nums text-slate-900">{formatINR(p.wholesale_price)}</p>
																{inBill ? (
																	<p className="text-xs font-semibold text-emerald-600">✓ In bill · {inBill.qty}</p>
																) : (
																	<StockLabel stock={p.stock} />
																)}
															</div>
															<span
																aria-hidden
																className={`flex h-9 shrink-0 items-center gap-1 rounded-lg px-3 text-sm font-semibold transition-colors ${
																	active ? "bg-primary text-white shadow-sm" : "bg-primary/10 text-primary"
																}`}
															>
																<span className="text-base leading-none">+</span>
																{inBill ? "1" : "Add"}
															</span>
														</div>
													);
												}}
												footer={(q, close) => (
													<div className="divide-y divide-slate-100">
														<button
															type="button"
															onPointerDown={(e) => e.preventDefault()}
															onClick={() => openQuickAdd("product", q, close)}
															className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-100"
														>
															<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold leading-none text-white shadow-sm">+</span>
															<span className="min-w-0">
																<span className="block truncate text-sm font-semibold text-primary">{q ? <>Add “{q}” as a new product</> : "Add new product"}</span>
																<span className="block text-xs text-slate-500">Saves it to your catalogue and adds it to this bill</span>
															</span>
														</button>
														<button
															type="button"
															onPointerDown={(e) => e.preventDefault()}
															onClick={() => {
																close();
																productInputRef.current?.blur();
																addCustomItem(q);
															}}
															className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
														>
															Or add {q ? <>“{q}”</> : "an item"} to this bill only, without saving it
														</button>
													</div>
												)}
											/>
									</div>

									<BillItemsEditor
										items={state.items}
										showErrors={showErrors}
										highlightKey={highlightKey}
										onChange={(key, patch) => dispatch({ type: "updateItem", key, patch })}
										onRemove={(key) => dispatch({ type: "removeItem", key })}
									/>
									{showErrors && errors.items && <p className="mt-2 text-sm font-medium text-red-600">{errors.items}</p>}
								</Section>
							</div>

							{/* ------------- Right: summary (sticky on laptops) ------------- */}
							<aside className="lg:sticky lg:top-24">
								<Section step={3} title="Review & finish" done={isValid}>
									<dl className="space-y-3 text-sm">
										<Row label="Customer" value={state.customer.name || <span className="text-slate-400">Not added</span>} />
										<Row label={`Items (${state.items.length})`} value={<span className="tabular-nums">{totalQty} qty</span>} />
										<div className="border-t border-dashed border-slate-200" />
										<Row label="Subtotal" value={<span className="tabular-nums">{formatINR(totals.subtotal)}</span>} />
									</dl>

									<div className="mt-4">
										<p className="mb-2 text-sm font-medium text-slate-700">GST rate</p>
										<div className="flex flex-wrap items-center gap-2">
											{GST_PRESETS.map((r) => (
												<button
													key={r}
													type="button"
													onClick={() => dispatch({ type: "gst", rate: r })}
													aria-pressed={state.gstRate === r}
													className={`h-10 min-w-14 rounded-xl border px-3 text-sm font-semibold transition ${
														state.gstRate === r
															? "border-primary bg-primary text-white shadow-md shadow-primary/25"
															: "border-slate-300 bg-white text-slate-700 hover:border-primary hover:text-primary"
													}`}
												>
													{r}%
												</button>
											))}
											<label className="relative">
												<span className="sr-only">Custom GST rate</span>
												<input
													type="number"
													min={0}
													max={100}
													step="0.5"
													inputMode="decimal"
													value={state.gstRate}
													onChange={(e) => {
														const n = Number(e.target.value);
														dispatch({ type: "gst", rate: Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0 });
													}}
													className={`h-10 w-20 rounded-xl border bg-white pl-3 pr-6 text-sm font-semibold focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 ${
														(GST_PRESETS as readonly number[]).includes(state.gstRate) ? "border-slate-300 text-slate-500" : "border-primary text-slate-900"
													}`}
												/>
												<span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">%</span>
											</label>
										</div>
									</div>

									<dl className="mt-4 space-y-3 text-sm">
										{gstBreakup(state.gstRate, totals.gstAmount, state.customer.gst, business?.gstin).map((line) => (
										<Row key={line.label} label={line.label} value={<span className="tabular-nums">{formatINR(line.amount)}</span>} />
									))}
										{totals.discountAmount > 0 && (
											<>
												<Row label="Total before discount" value={<span className="tabular-nums">{formatINR(totals.grossTotal)}</span>} />
												<Row
													label={state.discount.type === "percent" ? `Discount (${state.discount.value}%)` : "Discount"}
													value={<span className="tabular-nums text-emerald-700">−{formatINR(totals.discountAmount)}</span>}
												/>
											</>
										)}
									</dl>

									<DiscountEditor
										discount={state.discount}
										grossTotal={totals.grossTotal}
										discountAmount={totals.discountAmount}
										onChange={(discount) => dispatch({ type: "discount", discount })}
									/>

									<div className="mt-4 rounded-2xl bg-linear-to-br from-primary to-secondary p-4 text-white shadow-lg shadow-primary/25">
										<div className="flex items-baseline justify-between gap-3">
											<span className="text-sm font-medium text-white/85">Total payable</span>
											<span className="text-2xl font-bold tabular-nums sm:text-3xl">{formatINR(totals.total)}</span>
										</div>
										{totals.discountAmount > 0 && (
											<p className="mt-1 text-xs font-semibold text-white">
												<span className="mr-1.5 font-normal text-white/70 line-through">{formatINR(totals.grossTotal)}</span>
												Customer saves {formatINR(totals.discountAmount)}
											</p>
										)}
										{totals.total > 0 && <p className="mt-1.5 text-xs leading-snug text-white/80">{amountInWords(totals.total)}</p>}
									</div>

									{/* In the card on every screen size (no floating bar on phones, so nothing can cover it). */}
									<div className="mt-4 grid gap-2">
										<button type="button" onClick={goToPreview} className="btn btn-primary w-full py-3.5 text-base">
											<EyeIcon /> Preview &amp; save bill
										</button>
										<button
											type="button"
											onClick={startNewBill}
											className="h-11 rounded-xl text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
										>
											Start a new bill
										</button>
									</div>
								</Section>
							</aside>
						</div>

					</>
				) : (
					<motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
						{/* Preview toolbar */}
						<div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:p-4 print:hidden">
							<SaveStatus state={saveState} dirty={isDirty} onRetry={saveBill} />
							<div className="grid grid-cols-2 gap-2 sm:ml-auto sm:flex sm:flex-wrap">
								<button
									type="button"
									onClick={() => invoicePdf.share(billData)}
									disabled={invoicePdf.busy !== null}
									className="col-span-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 text-base font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:brightness-95 disabled:opacity-70 sm:order-last sm:h-11 sm:text-sm"
								>
									{invoicePdf.busy === "share" ? <Spinner light /> : <WhatsAppIcon />}
									{invoicePdf.busy === "share" ? "Preparing PDF…" : "Send PDF on WhatsApp"}
								</button>
								<button type="button" onClick={() => invoicePdf.download(billData)} disabled={invoicePdf.busy !== null} className={toolbarBtn}>
									{invoicePdf.busy === "download" ? (
										<Spinner />
									) : (
										<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
											<path strokeLinecap="round" strokeLinejoin="round" d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" />
										</svg>
									)}
									Download PDF
								</button>
								<button type="button" onClick={printBill} className={toolbarBtn}>
									<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
										<path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
									</svg>
									Print
								</button>
								<button type="button" onClick={() => setView("edit")} className={toolbarBtn}>
									<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
										<path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
									</svg>
									Edit
								</button>
								<button type="button" onClick={startNewBill} className={toolbarBtn}>
									<span className="text-lg leading-none">+</span> New bill
								</button>
							</div>
						</div>

						<BillPreview billData={billData} />
					</motion.div>
				)}
			</div>

			<AddCustomerModal
				open={quickAdd?.type === "customer"}
				initialQuery={quickAdd?.query ?? ""}
				onClose={() => setQuickAdd(null)}
				onCreated={(shop) => {
					setQuickAdd(null);
					dispatch({ type: "linkShop", shop });
					notify(
						(shop as Shop & { loginCreated?: boolean }).loginCreated
							? `${shop.name} saved and added to the bill. Login made for ${shop.email}: they set their password with "Forgot password".`
							: `${shop.name} saved and added to the bill`,
					);
				}}
			/>
			<AddProductModal
				open={quickAdd?.type === "product"}
				initialQuery={quickAdd?.query ?? ""}
				onClose={() => setQuickAdd(null)}
				onCreated={(product) => {
					setQuickAdd(null);
					addProduct(product);
				}}
			/>
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* Small presentational pieces                                         */
/* ------------------------------------------------------------------ */

const toolbarBtn =
	"inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";

function inputCls(invalid: boolean) {
	return `h-12 w-full rounded-xl border bg-white px-3.5 text-base text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:outline-none focus:ring-4 ${
		invalid ? "border-red-400 focus:border-red-500 focus:ring-red-500/15" : "border-slate-300 focus:border-primary focus:ring-primary/15"
	}`;
}

function Section({
	step,
	title,
	hint,
	done,
	badge,
	children,
}: {
	step: number;
	title: string;
	hint?: string;
	done?: boolean;
	badge?: string;
	children: ReactNode;
}) {
	return (
		<section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
			<div className="mb-4 flex items-start gap-3 sm:mb-5">
				<span
					className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors ${
						done ? "bg-emerald-500 text-white" : "bg-primary/10 text-primary"
					}`}
					aria-hidden
				>
					{done ? (
						<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
							<path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
						</svg>
					) : (
						step
					)}
				</span>
				<div className="min-w-0 flex-1">
					<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
						<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>
							{title}
						</h2>
						{badge && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{badge}</span>}
					</div>
					{hint && <p className="mt-0.5 text-sm text-slate-500">{hint}</p>}
				</div>
			</div>
			{children}
		</section>
	);
}

function Field({
	label,
	required,
	hint,
	error,
	className = "",
	children,
}: {
	label: string;
	required?: boolean;
	hint?: string;
	error?: string;
	className?: string;
	children: ReactNode;
}) {
	return (
		<label className={`block ${className}`}>
			<span className="mb-1.5 flex items-center gap-1 text-sm font-medium text-slate-700">
				{label}
				{required && <span className="text-red-500">*</span>}
				{hint && <span className="font-normal text-slate-400">({hint})</span>}
			</span>
			{children}
			{error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
		</label>
	);
}

function Row({ label, value }: { label: string; value: ReactNode }) {
	return (
		<div className="flex items-center justify-between gap-4">
			<dt className="text-slate-500">{label}</dt>
			<dd className="truncate text-right font-semibold text-slate-900">{value}</dd>
		</div>
	);
}

function Avatar({ name }: { name: string }) {
	const initials = name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((w) => w[0]?.toUpperCase())
		.join("");
	return (
		<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-secondary text-xs font-bold text-white">
			{initials || "?"}
		</span>
	);
}

function StockLabel({ stock }: { stock: number }) {
	if (!(stock > 0)) return <p className="text-xs font-semibold text-red-600">Out of stock</p>;
	if (stock < 20) return <p className="text-xs font-semibold text-amber-600">Low stock · {stock}</p>;
	return <p className="text-xs text-slate-500">In stock · {stock}</p>;
}

function SaveStatus({ state, dirty, onRetry }: { state: SaveState; dirty: boolean; onRetry: () => void }) {
	return (
		<AnimatePresence mode="wait" initial={false}>
			<motion.div
				key={state}
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
				className="flex items-center gap-2 text-sm font-medium"
			>
				{state === "saving" && (
					<>
						<span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-primary" />
						<span className="text-slate-600">Saving bill…</span>
					</>
				)}
				{state === "saved" && !dirty && (
					<>
						<span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
							<svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
								<path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
							</svg>
						</span>
						<span className="text-emerald-700">Saved to All bills</span>
					</>
				)}
				{state === "error" && (
					<>
						<span className="text-red-600">Not saved.</span>
						<button type="button" onClick={onRetry} className="font-semibold text-primary hover:underline">
							Try again
						</button>
					</>
				)}
			</motion.div>
		</AnimatePresence>
	);
}

function LoadingSkeleton() {
	return (
		<div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
			<div className="space-y-5">
				{[96, 300, 220].map((h, i) => (
					<div key={i} className="animate-pulse rounded-2xl border border-slate-200 bg-white" style={{ height: h }} />
				))}
			</div>
			<div className="hidden h-96 animate-pulse rounded-2xl border border-slate-200 bg-white lg:block" />
		</div>
	);
}

function Spinner({ light = false }: { light?: boolean }) {
	return (
		<span
			aria-hidden
			className={`h-4 w-4 animate-spin rounded-full border-2 ${light ? "border-white/40 border-t-white" : "border-slate-300 border-t-primary"}`}
		/>
	);
}

function EyeIcon() {
	return (
		<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
			<path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
			<path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
		</svg>
	);
}

function WhatsAppIcon() {
	return (
		<svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
			<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
		</svg>
	);
}
