"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import { formatINR, round2 } from "@/lib/billing";
import type { Order, Product } from "@/lib/types";
import type { DashboardOrder } from "./CustomerDashboard";
import { formatDay } from "./khata";

const STATUS: Record<Order["status"], { label: string; cls: string }> = {
	pending: { label: "Waiting for confirmation", cls: "bg-amber-50 text-amber-800" },
	confirmed: { label: "Confirmed", cls: "bg-sky-50 text-sky-800" },
	shipped: { label: "On the way", cls: "bg-indigo-50 text-indigo-800" },
	delivered: { label: "Delivered", cls: "bg-emerald-50 text-emerald-800" },
	cancelled: { label: "Cancelled", cls: "bg-slate-100 text-slate-600" },
};

type Line = { productId: string; name: string; price: number; mrp: number; minQty: number; qty: number };

/** The shop's orders with their status, and a form to place a new one from the catalogue. */
export default function OrdersTab({ orders }: { orders: DashboardOrder[] }) {
	const router = useRouter();
	const { notify } = useToast();
	const [ordering, setOrdering] = useState(orders.length === 0);
	const [cancelling, setCancelling] = useState<string | null>(null);

	async function cancel(o: DashboardOrder) {
		if (!window.confirm("Cancel this order?")) return;
		setCancelling(o.id);
		try {
			const res = await fetch(`/api/me/orders/${o.id}/cancel`, { method: "POST" });
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.error || "Couldn't cancel the order");
			notify("Order cancelled");
			router.refresh();
		} catch (err) {
			notify((err as Error).message);
		} finally {
			setCancelling(null);
		}
	}

	return (
		<div className="space-y-6">
			{ordering ? (
				<NewOrder onDone={() => setOrdering(false)} onCancel={orders.length ? () => setOrdering(false) : undefined} />
			) : (
				<button type="button" onClick={() => setOrdering(true)} className="btn btn-primary px-5 py-2.5">
					+ New order
				</button>
			)}

			{orders.length > 0 && (
				<div>
					<h2 className="mb-3 font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>My orders</h2>
					<ul className="space-y-3">
						{orders.map((o) => (
							<li key={o.id} className="rounded-xl border border-slate-200 bg-white p-4">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<p className="text-sm text-slate-600">
										Ordered {formatDay(o.createdAt)} · <span className="font-mono text-xs">#{o.id.slice(-6).toUpperCase()}</span>
									</p>
									<span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[o.status].cls}`}>{STATUS[o.status].label}</span>
								</div>
								<ul className="mt-3 space-y-1 text-sm">
									{o.items.map((i, n) => (
										<li key={n} className="flex justify-between gap-3">
											<span className="text-slate-800">
												{i.name} <span className="text-slate-500">× {i.qty}</span>
											</span>
											<span className="tabular-nums text-slate-600">{formatINR(i.price * i.qty)}</span>
										</li>
									))}
								</ul>
								<p className="mt-3 flex justify-between border-t border-slate-100 pt-2 text-sm font-semibold text-slate-900">
									<span>Total (before GST)</span>
									<span className="tabular-nums">{formatINR(o.total)}</span>
								</p>
								{o.status === "pending" && (
									<button
										type="button"
										onClick={() => cancel(o)}
										disabled={cancelling === o.id}
										className="mt-3 text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
									>
										{cancelling === o.id ? "Cancelling…" : "Cancel order"}
									</button>
								)}
							</li>
						))}
					</ul>
				</div>
			)}
		</div>
	);
}

function NewOrder({ onDone, onCancel }: { onDone: () => void; onCancel?: () => void }) {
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
	const setQty = (id: string, qty: number) => setLines((ls) => ls.map((l) => (l.productId === id ? { ...l, qty } : l)));
	const total = round2(lines.reduce((s, l) => s + l.price * (l.qty || 0), 0));
	const tooFew = lines.find((l) => l.qty < l.minQty);

	async function place() {
		if (tooFew) return notify(`${tooFew.name}: the minimum order is ${tooFew.minQty}`);
		setPlacing(true);
		try {
			const res = await fetch("/api/me/orders", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ items: lines.map((l) => ({ productId: l.productId, qty: l.qty })) }),
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.error || "Couldn't place the order");
			notify("Order placed. Jai Mata Di will confirm it soon.");
			setLines([]);
			onDone();
			router.refresh();
		} catch (err) {
			notify((err as Error).message);
		} finally {
			setPlacing(false);
		}
	}

	return (
		<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
			<div className="flex items-center justify-between gap-3">
				<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>New order</h2>
				{onCancel && (
					<button type="button" onClick={onCancel} className="text-sm font-medium text-slate-500 hover:text-slate-800">
						Cancel
					</button>
				)}
			</div>

			<input
				type="search"
				value={query}
				onChange={(e) => setQuery(e.target.value)}
				placeholder="Search product, brand or company…"
				aria-label="Search products"
				className="mt-4 h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
			/>
			<ul className="mt-2 max-h-72 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200" aria-busy={searching}>
				{results.length === 0 ? (
					<li className="px-4 py-5 text-center text-sm text-slate-500">{searching ? "Searching…" : "No products found"}</li>
				) : (
					results.map((p) => (
						<li key={p.id} className="flex items-center gap-3 px-4 py-2.5">
							<div className="min-w-0 flex-1">
								<p className="truncate font-medium text-slate-900">{p.name}</p>
								<p className="text-xs text-slate-500">
									{[p.pack_size && `Pack ${p.pack_size}`, `MRP ${formatINR(p.mrp)}`, `Min. ${Math.max(1, p.min_order_qty || 1)}`].filter(Boolean).join(" · ")}
								</p>
							</div>
							<p className="text-sm font-semibold tabular-nums text-slate-900">{formatINR(p.wholesale_price)}</p>
							<button type="button" onClick={() => add(p)} className="rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary transition hover:bg-primary/20">
								Add
							</button>
						</li>
					))
				)}
			</ul>

			{lines.length > 0 && (
				<div className="mt-5">
					<h3 className="font-semibold uppercase tracking-wider text-slate-500" style={{ fontSize: "0.875rem", lineHeight: 1.4 }}>In this order</h3>
					<ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
						{lines.map((l) => (
							<li key={l.productId} className="flex flex-wrap items-center gap-3 px-4 py-3">
								<div className="min-w-0 flex-1">
									<p className="truncate font-medium text-slate-900">{l.name}</p>
									<p className="text-xs text-slate-500">
										{formatINR(l.price)} each{l.qty < l.minQty && <span className="ml-2 font-medium text-amber-700">Minimum {l.minQty}</span>}
									</p>
								</div>
								<input
									type="number"
									inputMode="numeric"
									min={1}
									step={1}
									value={l.qty || ""}
									onChange={(e) => setQty(l.productId, Math.max(0, Math.floor(Number(e.target.value) || 0)))}
									aria-label={`Quantity of ${l.name}`}
									className="h-10 w-20 rounded-lg border border-slate-300 px-2 text-center text-base focus:border-primary focus:outline-none"
								/>
								<p className="w-24 text-right font-semibold tabular-nums text-slate-900">{formatINR(l.price * (l.qty || 0))}</p>
								<button type="button" onClick={() => setLines((ls) => ls.filter((x) => x.productId !== l.productId))} className="text-sm text-slate-400 hover:text-red-600" aria-label={`Remove ${l.name}`}>
									✕
								</button>
							</li>
						))}
					</ul>
					<div className="mt-4 flex flex-wrap items-center justify-between gap-3">
						<div>
							<p className="text-lg font-bold tabular-nums text-slate-900">{formatINR(total)}</p>
							<p className="text-xs text-slate-500">Before GST. Jai Mata Di confirms the final bill.</p>
						</div>
						<button type="button" onClick={place} disabled={placing || lines.some((l) => !l.qty)} className="btn btn-primary px-6 py-2.5 disabled:opacity-60">
							{placing ? "Placing order…" : "Place order"}
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
