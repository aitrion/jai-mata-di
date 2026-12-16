"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { T } from "@/components/i18n/T";
import { useToast } from "@/components/microcopy/Toast";
import { formatINR, round2 } from "@/lib/billing";
import { useLang, tr } from "@/lib/i18n-client";
import { formatDay } from "@/lib/khata";
import type { Order, Product } from "@/lib/types";
import type { DashboardOrder } from "./CustomerDashboard";
import { Icon } from "./icons";

/** Name the dashboard page gives an item whose product was deleted (app/dashboard/page.tsx). */
const GONE = "Product no longer listed";

const STATUS: Record<Order["status"], { label: string; labelHi: string; cls: string }> = {
	pending: { label: "Waiting for confirmation", labelHi: "कन्फ़र्म होना बाकी", cls: "bg-amber-50 text-amber-800 ring-amber-200" },
	confirmed: { label: "Confirmed", labelHi: "कन्फ़र्म", cls: "bg-sky-50 text-sky-800 ring-sky-200" },
	shipped: { label: "On the way", labelHi: "रास्ते में", cls: "bg-indigo-50 text-indigo-800 ring-indigo-200" },
	delivered: { label: "Delivered", labelHi: "डिलीवर हो गया", cls: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
	cancelled: { label: "Cancelled", labelHi: "रद्द", cls: "bg-slate-100 text-slate-600 ring-slate-200" },
};

export function OrderStatusChip({ status, small }: { status: Order["status"]; small?: boolean }) {
	return (
		<span className={`inline-flex rounded-full font-semibold ring-1 ring-inset ${small ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"} ${STATUS[status].cls}`}>
			<T en={STATUS[status].label} hi={STATUS[status].labelHi} />
		</span>
	);
}

const STEPS: { id: Order["status"]; label: string; labelHi: string }[] = [
	{ id: "pending", label: "Placed", labelHi: "ऑर्डर हुआ" },
	{ id: "confirmed", label: "Confirmed", labelHi: "कन्फ़र्म" },
	{ id: "shipped", label: "On the way", labelHi: "रास्ते में" },
	{ id: "delivered", label: "Delivered", labelHi: "डिलीवर हो गया" },
];

/** Placed → Confirmed → On the way → Delivered, with the steps done so far filled in. */
function Progress({ status }: { status: Order["status"] }) {
	const lang = useLang();
	const at = STEPS.findIndex((s) => s.id === status);
	return (
		<ol className="mt-4 grid grid-cols-4" aria-label={tr(lang, `Order status: ${STATUS[status].label}`, `ऑर्डर की स्थिति: ${STATUS[status].labelHi}`)}>
			{STEPS.map((s, i) => {
				const done = i <= at;
				return (
					<li key={s.id} className="relative flex flex-col items-center text-center">
						{i > 0 && <span className={`absolute right-1/2 top-3 h-0.5 w-full -translate-y-1/2 ${i <= at ? "bg-emerald-500" : "bg-slate-200"}`} aria-hidden />}
						<span
							className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-white ring-4 ring-white ${done ? "bg-emerald-500" : "bg-slate-200"}`}
							aria-hidden
						>
							{done && <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />}
						</span>
						<span className={`mt-1.5 text-[11px] font-medium sm:text-xs ${done ? "text-slate-800" : "text-slate-400"}`}>
							<T en={s.label} hi={s.labelHi} />
						</span>
					</li>
				);
			})}
		</ol>
	);
}

type Line = { productId: string; name: string; price: number; mrp: number; minQty: number; qty: number };

/** The shop's orders with their progress, and a form to place a new one from the catalogue. */
export default function OrdersTab({
	orders,
	olderHidden = 0,
	startOrdering,
	onOpenBill,
}: {
	orders: DashboardOrder[];
	/** How many older orders are left out (the dashboard loads the latest 100). */
	olderHidden?: number;
	startOrdering: boolean;
	onOpenBill: (billId: string) => void;
}) {
	const lang = useLang();
	const router = useRouter();
	const { notify } = useToast();
	const [ordering, setOrdering] = useState(startOrdering);
	const [cancelling, setCancelling] = useState<string | null>(null);

	async function cancel(o: DashboardOrder) {
		if (!window.confirm(tr(lang, "Cancel this order?", "क्या यह ऑर्डर रद्द करना है?"))) return;
		setCancelling(o.id);
		try {
			const res = await fetch(`/api/me/orders/${o.id}/cancel`, { method: "POST" });
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.error || tr(lang, "Couldn't cancel the order", "ऑर्डर रद्द नहीं हो पाया"));
			notify(tr(lang, "Order cancelled", "ऑर्डर रद्द हो गया"));
			router.refresh();
		} catch (err) {
			notify((err as Error).message);
		} finally {
			setCancelling(null);
		}
	}

	return (
		<div className="space-y-5">
			{ordering ? (
				<NewOrder onDone={() => setOrdering(false)} onCancel={orders.length ? () => setOrdering(false) : undefined} />
			) : (
				<button
					type="button"
					onClick={() => setOrdering(true)}
					className="flex w-full items-center gap-4 rounded-3xl border-2 border-dashed border-sky-200 bg-sky-50/50 p-4 text-left transition hover:border-sky-300 hover:bg-sky-50 sm:p-5"
				>
					<span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0A7BBF] text-white shadow-sm">
						<Icon name="plus" />
					</span>
					<span>
						<span className="block font-semibold text-slate-900">
							<T en="Place a new order" hi="नया ऑर्डर करें" />
						</span>
						<span className="block text-sm text-slate-500">
							<T en="Search medicines, set quantities and send it to Jai Mata Di." hi="दवाइयाँ खोजें, मात्रा चुनें और जय माता दी को भेजें।" />
						</span>
					</span>
				</button>
			)}

			{orders.length > 0 && (
				<section>
					<h2 className="mb-3 font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>
						<T en="My orders" hi="मेरे ऑर्डर" />
					</h2>
					<ul className="grid gap-4 xl:grid-cols-2">
						{orders.map((o) => (
							<li key={o.id} className="flex flex-col rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 sm:p-5" data-testid="order-card">
								<div className="flex flex-wrap items-start justify-between gap-2">
									<div>
										<p className="font-semibold text-slate-900">
											<T en="Order" hi="ऑर्डर" /> <span className="font-mono">#{o.id.slice(-6).toUpperCase()}</span>
										</p>
										<p className="text-xs text-slate-500">
											<T en="Ordered" hi="ऑर्डर किया:" /> {formatDay(o.createdAt)}
										</p>
									</div>
									<OrderStatusChip status={o.status} />
								</div>

								{o.status !== "cancelled" && <Progress status={o.status} />}

								<ul className="mt-4 space-y-1.5 text-sm">
									{o.items.map((i, n) => (
										<li key={n} className="flex justify-between gap-3">
											<span className="min-w-0 text-slate-700">
												{i.name === GONE ? <T en={GONE} hi="यह उत्पाद अब उपलब्ध नहीं" /> : i.name} <span className="text-slate-400">× {i.qty}</span>
											</span>
											<span className="shrink-0 tabular-nums text-slate-600">{formatINR(i.price * i.qty)}</span>
										</li>
									))}
								</ul>
								<div className="mt-auto">
									<p className="mt-3 flex justify-between border-t border-dashed border-slate-200 pt-3 text-sm font-semibold text-slate-900">
										<span>
											<T en="Total (before GST)" hi="कुल (GST से पहले)" />
										</span>
										<span className="tabular-nums">{formatINR(o.total)}</span>
									</p>
									{(o.bill || o.status === "pending") && (
										<div className="mt-3 flex flex-wrap gap-2">
											{o.bill && (
												<button
													type="button"
													onClick={() => onOpenBill(o.bill!.id)}
													className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
												>
													<Icon name="bill" className="h-4 w-4" /> <T en="View bill" hi="बिल देखें" /> {o.bill.billNumber}
												</button>
											)}
											{o.status === "pending" && (
												<button
													type="button"
													onClick={() => cancel(o)}
													disabled={cancelling === o.id}
													className="inline-flex min-h-10 items-center rounded-xl px-4 text-sm font-semibold text-red-600 ring-1 ring-red-200 transition hover:bg-red-50 disabled:opacity-50"
												>
													{cancelling === o.id ? <T en="Cancelling…" hi="रद्द हो रहा है…" /> : <T en="Cancel order" hi="ऑर्डर रद्द करें" />}
												</button>
											)}
										</div>
									)}
								</div>
							</li>
						))}
					</ul>
					{olderHidden > 0 && (
						<p className="mt-4 text-center text-sm text-slate-500">
							<T
								en={`Showing your latest ${orders.length} orders. ${olderHidden} older order${olderHidden === 1 ? " is" : "s are"} not shown; call us if you need one.`}
								hi={`आपके आख़िरी ${orders.length} ऑर्डर दिख रहे हैं। ${olderHidden} पुराने ऑर्डर यहाँ नहीं दिख रहे; ज़रूरत हो तो हमें कॉल करें।`}
							/>
						</p>
					)}
				</section>
			)}
		</div>
	);
}

function NewOrder({ onDone, onCancel }: { onDone: () => void; onCancel?: () => void }) {
	const lang = useLang();
	const router = useRouter();
	const { notify } = useToast();
	const [query, setQuery] = useState("");
	const [results, setResults] = useState<Product[]>([]);
	const [searching, setSearching] = useState(false);
	const [lines, setLines] = useState<Line[]>([]);
	const [placing, setPlacing] = useState(false);

	// Search the catalogue as they type (short pause so every key press isn't a request).
	useEffect(() => {
		const ctrl = new AbortController();
		const t = setTimeout(async () => {
			setSearching(true);
			try {
				const params = new URLSearchParams({ pageSize: "12", lite: "1" });
				if (query.trim()) params.set("search", query.trim());
				const res = await fetch(`/api/products?${params}`, { signal: ctrl.signal });
				const data = await res.json();
				setResults(data.items ?? []);
			} catch {
				/* aborted or offline: keep the last results */
			} finally {
				if (!ctrl.signal.aborted) setSearching(false);
			}
		}, 250);
		return () => {
			clearTimeout(t);
			ctrl.abort();
		};
	}, [query]);

	const add = (p: Product) => {
		const minQty = Math.max(1, p.min_order_qty || 1);
		setLines((ls) =>
			ls.some((l) => l.productId === p.id)
				? ls.map((l) => (l.productId === p.id ? { ...l, qty: l.qty + 1 } : l))
				: [...ls, { productId: p.id, name: p.pack_size?.trim() ? `${p.name} (${p.pack_size.trim()})` : p.name, price: p.wholesale_price, mrp: p.mrp, minQty, qty: minQty }],
		);
	};
	const setQty = (id: string, qty: number) => setLines((ls) => ls.map((l) => (l.productId === id ? { ...l, qty: Math.max(0, qty) } : l)));
	const total = round2(lines.reduce((s, l) => s + l.price * (l.qty || 0), 0));
	const units = lines.reduce((s, l) => s + (l.qty || 0), 0);
	const tooFew = lines.find((l) => l.qty < l.minQty);

	async function place() {
		if (tooFew) return notify(tr(lang, `${tooFew.name}: the minimum order is ${tooFew.minQty}`, `${tooFew.name}: कम से कम ${tooFew.minQty} का ऑर्डर करें`));
		setPlacing(true);
		try {
			const res = await fetch("/api/me/orders", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ items: lines.map((l) => ({ productId: l.productId, qty: l.qty })) }),
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.error || tr(lang, "Couldn't place the order", "ऑर्डर नहीं हो पाया"));
			notify(tr(lang, "Order placed. Jai Mata Di will confirm it soon.", "ऑर्डर हो गया। जय माता दी जल्द ही इसे कन्फ़र्म करेंगे।"));
			setLines([]);
			onDone();
			router.refresh();
		} catch (err) {
			notify((err as Error).message);
		} finally {
			setPlacing(false);
		}
	}

	const inCart = new Set(lines.map((l) => l.productId));

	return (
		<section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
			<div className="flex items-center justify-between gap-3">
				<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>
					<T en="New order" hi="नया ऑर्डर" />
				</h2>
				{onCancel && (
					<button type="button" onClick={onCancel} className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800">
						<T en="Cancel" hi="रद्द करें" />
					</button>
				)}
			</div>

			<div className="mt-4 grid gap-5 xl:grid-cols-[1fr_minmax(0,26rem)]">
				{/* Catalogue */}
				<div>
					<div className="relative">
						<Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
						<input
							type="search"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder={tr(lang, "Search medicine, brand or company…", "दवा, ब्रांड या कंपनी खोजें…")}
							aria-label={tr(lang, "Search products", "उत्पाद खोजें")}
							className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-base text-slate-900 focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/15"
						/>
					</div>
					<ul className="mt-3 max-h-[26rem] space-y-2 overflow-y-auto pr-1" aria-busy={searching}>
						{results.length === 0 ? (
							<li className="rounded-2xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">{searching ? <T en="Searching…" hi="खोज रहे हैं…" /> : <T en="No products found" hi="कोई उत्पाद नहीं मिला" />}</li>
						) : (
							results.map((p) => (
								<li key={p.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 px-3.5 py-3 transition hover:border-slate-200 hover:bg-slate-50/60">
									<div className="min-w-0 flex-1">
										<p className="truncate font-medium text-slate-900">{p.name}</p>
										<p className="truncate text-xs text-slate-500">
											<T
												en={[p.pack_size && `Pack ${p.pack_size}`, `MRP ${formatINR(p.mrp)}`, `Min. ${Math.max(1, p.min_order_qty || 1)}`].filter(Boolean).join(" · ")}
												hi={[p.pack_size && `पैक ${p.pack_size}`, `MRP ${formatINR(p.mrp)}`, `कम से कम ${Math.max(1, p.min_order_qty || 1)}`].filter(Boolean).join(" · ")}
											/>
										</p>
									</div>
									<p className="text-sm font-bold tabular-nums text-slate-900">{formatINR(p.wholesale_price)}</p>
									<button
										type="button"
										onClick={() => add(p)}
										className={`inline-flex min-h-9 items-center gap-1 rounded-xl px-3 text-sm font-semibold transition ${
											inCart.has(p.id) ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-[#0A7BBF] text-white hover:bg-[#0868A3]"
										}`}
										aria-label={tr(lang, `Add ${p.name}`, `${p.name} जोड़ें`)}
									>
										{inCart.has(p.id) ? <Icon name="check" className="h-4 w-4" /> : <Icon name="plus" className="h-4 w-4" />}
										{inCart.has(p.id) ? "+1" : <T en="Add" hi="जोड़ें" />}
									</button>
								</li>
							))
						)}
					</ul>
				</div>

				{/* Cart */}
				<div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/70 xl:sticky xl:top-24 xl:self-start">
					<h3 className="flex items-center justify-between font-semibold text-slate-900" style={{ fontSize: "0.9375rem", lineHeight: 1.4 }}>
						<T en="In this order" hi="इस ऑर्डर में" />
						{lines.length > 0 && (
							<span className="text-xs font-medium text-slate-500">
								<T en={`${units} units`} hi={`${units} यूनिट`} />
							</span>
						)}
					</h3>
					{lines.length === 0 ? (
						<p className="py-8 text-center text-sm text-slate-500">
							<T en="Add medicines from the list." hi="सूची से दवाइयाँ जोड़ें।" />
						</p>
					) : (
						<ul className="mt-3 space-y-2">
							{lines.map((l) => (
								<li key={l.productId} className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
									<div className="flex items-start gap-2">
										<p className="min-w-0 flex-1 text-sm font-medium text-slate-900">{l.name}</p>
										<button
											type="button"
											onClick={() => setLines((ls) => ls.filter((x) => x.productId !== l.productId))}
											className="-m-1 rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
											aria-label={tr(lang, `Remove ${l.name}`, `${l.name} हटाएँ`)}
										>
											<Icon name="x" className="h-4 w-4" />
										</button>
									</div>
									<div className="mt-2 flex items-center justify-between gap-3">
										<div className="flex items-center rounded-xl ring-1 ring-slate-200">
											<button
												type="button"
												onClick={() => setQty(l.productId, l.qty - 1)}
												disabled={l.qty <= 1}
												className="flex h-9 w-9 items-center justify-center rounded-l-xl text-slate-600 hover:bg-slate-100 disabled:opacity-40"
												aria-label={tr(lang, `One less ${l.name}`, `${l.name} एक कम`)}
											>
												<Icon name="minus" className="h-4 w-4" />
											</button>
											<input
												type="number"
												inputMode="numeric"
												min={1}
												step={1}
												value={l.qty || ""}
												onChange={(e) => setQty(l.productId, Math.floor(Number(e.target.value) || 0))}
												aria-label={tr(lang, `Quantity of ${l.name}`, `${l.name} की मात्रा`)}
												className="h-9 w-14 border-x border-slate-200 text-center text-base font-semibold tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
											/>
											<button
												type="button"
												onClick={() => setQty(l.productId, l.qty + 1)}
												className="flex h-9 w-9 items-center justify-center rounded-r-xl text-slate-600 hover:bg-slate-100"
												aria-label={tr(lang, `One more ${l.name}`, `${l.name} एक और`)}
											>
												<Icon name="plus" className="h-4 w-4" />
											</button>
										</div>
										<p className="text-sm font-bold tabular-nums text-slate-900">{formatINR(l.price * (l.qty || 0))}</p>
									</div>
									<p className="mt-1.5 text-xs text-slate-500">
										<T en={`${formatINR(l.price)} each`} hi={`${formatINR(l.price)} प्रति यूनिट`} />
										{l.qty < l.minQty && (
											<span className="ml-2 font-semibold text-amber-700">
												<T en={`Minimum ${l.minQty}`} hi={`कम से कम ${l.minQty}`} />
											</span>
										)}
									</p>
								</li>
							))}
						</ul>
					)}

					{lines.length > 0 && (
						<div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] -mx-4 -mb-4 mt-4 rounded-b-2xl border-t border-slate-200 bg-slate-50/95 p-4 backdrop-blur md:static md:bottom-auto">
							<div className="flex items-end justify-between gap-3">
								<div>
									<p className="text-xl font-bold tabular-nums text-slate-900" data-testid="order-total">
										{formatINR(total)}
									</p>
									<p className="text-xs text-slate-500">
										<T en="Before GST. Jai Mata Di confirms the final bill." hi="GST से पहले। फ़ाइनल बिल जय माता दी कन्फ़र्म करेंगे।" />
									</p>
								</div>
							</div>
							<button
								type="button"
								onClick={place}
								disabled={placing || lines.some((l) => !l.qty)}
								className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-linear-to-r from-[#0A7BBF] to-[#0E9EC4] text-base font-semibold text-white shadow-md shadow-sky-600/20 transition hover:brightness-105 disabled:opacity-60"
							>
								{placing ? <T en="Placing order…" hi="ऑर्डर हो रहा है…" /> : <T en="Place order" hi="ऑर्डर करें" />}
							</button>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
