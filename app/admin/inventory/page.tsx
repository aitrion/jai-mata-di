"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import { Product } from "@/lib/types";
import Pagination from "@/components/Pagination";
import PageHeader from "@/components/admin/PageHeader";
import SearchBar from "@/components/admin/SearchBar";
import PaginationInfo from "@/components/admin/PaginationInfo";
import PageSizeSelector from "@/components/admin/PageSizeSelector";
import { formatINR } from "@/lib/billing";
import { LOW_STOCK_LIMIT, STOCK_FILTERS, stockLevel, type StockFilter } from "@/lib/stock";

type StockStats = { products: number; low: number; out: number; value: number };

function AdminInventoryContent() {
	const searchParams = useSearchParams();
	const { notify } = useToast();
	const [products, setProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);
	const [pagination, setPagination] = useState({
		page: 1,
		pageSize: 20,
		totalPages: 1,
		totalCount: 0,
	});
	const [stats, setStats] = useState<StockStats | null>(null);
	/** The product whose stock is being changed (popup open). */
	const [editing, setEditing] = useState<Product | null>(null);

	const currentPage = Number(searchParams.get("page")) || 1;
	const currentPageSize = Number(searchParams.get("pageSize")) || 20;
	const currentSearch = searchParams.get("search") || "";
	const stockParam = searchParams.get("stock");
	const currentStock = STOCK_FILTERS.includes(stockParam as StockFilter) ? (stockParam as StockFilter) : "";

	// Counted in the database (no need to download every product to count them).
	const fetchStats = useCallback(async () => {
		try {
			const res = await fetch("/api/admin/products?stats=1");
			if (res.ok) setStats(await res.json());
		} catch (error) {
			console.error("Failed to fetch stats:", error);
		}
	}, []);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- fetches data for the current URL; the loader shows a spinner, then fills the list
		fetchStats();
	}, [fetchStats]);

	const fetchInventory = useCallback(async () => {
		try {
			setLoading(true);
			const params = new URLSearchParams({
				page: currentPage.toString(),
				pageSize: currentPageSize.toString(),
				lite: "1", // no photos needed here
			});
			if (currentSearch) params.append("search", currentSearch);
			if (currentStock) params.append("stock", currentStock);

			const res = await fetch(`/api/admin/products?${params.toString()}`);
			if (res.ok) {
				const data = await res.json();
				setProducts(data.items || []);
				setPagination({
					page: data.page || 1,
					pageSize: data.pageSize || 20,
					totalPages: data.totalPages || 1,
					totalCount: data.totalCount || 0,
				});
			} else {
				notify("Failed to fetch inventory");
			}
		} catch {
			notify("Error loading inventory");
		} finally {
			setLoading(false);
		}
	}, [currentPage, currentPageSize, currentSearch, currentStock, notify]);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- fetches data for the current URL; the loader shows a spinner, then fills the list
		fetchInventory();
	}, [fetchInventory]);

	/** Link that shows only one stock level (or all), keeping the search and page size. */
	const stockHref = (stock: StockFilter | "") => {
		const params = new URLSearchParams({ page: "1", pageSize: String(currentPageSize) });
		if (currentSearch) params.set("search", currentSearch);
		if (stock) params.set("stock", stock);
		return `/admin/inventory?${params.toString()}`;
	};
	const cardRing = (stock: StockFilter | "") => (currentStock === stock ? "ring-2 ring-primary" : "hover:-translate-y-0.5 hover:shadow-md");

	return (
		<div className="max-w-wrap container-px py-12">
			<PageHeader
				title="Inventory"
				subtitle="View and manage your product inventory"
			/>

			{/* Stats cards: tap one to show only those products */}
			<div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-6">
				<Link href={stockHref("")} className={`card block p-6 transition ${cardRing("")}`}>
					<div className="text-sm text-(--color-muted)">Total Products</div>
					<div className="mt-2 text-3xl font-bold text-(--color-darktext)">{stats ? stats.products : "–"}</div>
				</Link>
				<Link href={stockHref("low")} className={`card block p-6 transition ${cardRing("low")}`}>
					<div className="text-sm text-(--color-muted)">Low Stock (&lt; {LOW_STOCK_LIMIT})</div>
					<div className="mt-2 text-3xl font-bold text-yellow-600">{stats ? stats.low : "–"}</div>
				</Link>
				<Link href={stockHref("out")} className={`card block p-6 transition ${cardRing("out")}`}>
					<div className="text-sm text-(--color-muted)">Out of Stock</div>
					<div className="mt-2 text-3xl font-bold text-red-600">{stats ? stats.out : "–"}</div>
				</Link>
				<div className="card p-6">
					<div className="text-sm text-(--color-muted)">Total Inventory Value</div>
					<div className="mt-2 text-3xl font-bold text-(--color-primary)">{stats ? formatINR(stats.value) : "–"}</div>
				</div>
			</div>

			<SearchBar
				currentSearch={currentSearch}
				placeholder="Search by product, brand or company..."
				basePath="/admin/inventory"
				filterOptions={[
					{ value: "low", label: `Low stock (< ${LOW_STOCK_LIMIT})` },
					{ value: "out", label: "Out of stock" },
				]}
				currentFilter={currentStock}
				filterLabel="stock levels"
				filterParamName="stock"
			/>

			{loading ? (
				<div className="flex items-center justify-center py-12">
					<p className="text-(--color-muted)">Loading inventory...</p>
				</div>
			) : products.length === 0 ? (
				<div className="card p-12 text-center">
					<p className="text-(--color-muted)">
						{currentSearch || currentStock
							? currentStock === "low" && !currentSearch
								? "No products are low on stock."
								: currentStock === "out" && !currentSearch
									? "No products are out of stock."
									: "No products match this search."
							: "No products yet."}
					</p>
				</div>
			) : (
				<>
					<div className="mb-4 flex items-center justify-between">
						<PaginationInfo
							page={pagination.page}
							pageSize={pagination.pageSize}
							totalCount={pagination.totalCount}
							itemLabel="products"
						/>
						<PageSizeSelector currentPageSize={currentPageSize} />
					</div>
				<div className="card overflow-hidden p-0">
					<div className="overflow-x-auto">
						<table className="w-full table-auto" role="table" aria-label="Inventory list">
							<thead className="bg-(--surface-2)">
								<tr className="text-left text-sm font-semibold text-(--color-darktext)">
									<th scope="col" className="px-6 py-4">Product</th>
									<th scope="col" className="px-6 py-4">Brand</th>
									<th scope="col" className="px-6 py-4">Wholesale Price</th>
									<th scope="col" className="px-6 py-4">Stock</th>
									<th scope="col" className="px-6 py-4">Value</th>
									<th scope="col" className="px-6 py-4">Status</th>
									<th scope="col" className="px-6 py-4 text-right">Actions</th>
								</tr>
							</thead>
							<tbody>
								{products.map((p) => {
									const stockValue = p.stock * p.wholesale_price;
									const stockStatus = stockLevel(p.stock);
									return (
										<tr key={p.id} className="border-b border-(--color-border-light) transition-colors hover:bg-(--surface-2)/50">
											<td className="px-6 py-4 font-medium text-(--color-darktext)">{p.name}</td>
											<td className="px-6 py-4 text-(--color-muted)">{p.brand}</td>
											<td className="px-6 py-4">₹{p.wholesale_price.toFixed(2)}</td>
											<td className="px-6 py-4 font-semibold">{p.stock}</td>
											<td className="px-6 py-4 text-(--color-primary)">₹{stockValue.toFixed(2)}</td>
											<td className="px-6 py-4">
												<span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
													stockStatus === "out" ? "bg-red-100 text-red-800" :
													stockStatus === "low" ? "bg-yellow-100 text-yellow-800" :
													"bg-green-100 text-green-800"
												}`}>
													{stockStatus === "out" ? "Out of Stock" :
													 stockStatus === "low" ? "Low Stock" : "In Stock"}
												</span>
											</td>
											<td className="px-6 py-4 text-right">
												<button
													type="button"
													onClick={() => setEditing(p)}
													className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-primary hover:text-primary"
												>
													<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
														<path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
													</svg>
													Edit stock
													<span className="sr-only"> of {p.name}</span>
												</button>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				</div>
					{pagination.totalPages > 1 && (
						<div className="mt-6">
							<Pagination
								page={pagination.page}
								totalPages={pagination.totalPages}
								basePath="/admin/inventory"
								params={{
									search: currentSearch || undefined,
									stock: currentStock || undefined,
									pageSize: currentPageSize,
								}}
							/>
						</div>
					)}
				</>
			)}

			{editing && (
				<StockEditor
					product={editing}
					onClose={() => setEditing(null)}
					onSaved={(updated) => {
						setProducts((list) => list.map((x) => (x.id === updated.id ? { ...x, stock: updated.stock } : x)));
						notify(`Stock updated: ${updated.name} ${editing.stock} → ${updated.stock}`);
						setEditing(null);
						fetchStats(); // the Low / Out / Value cards
						if (currentStock) fetchInventory(); // the product may no longer match the filter
					}}
				/>
			)}
		</div>
	);
}

/** Popup to change one product's stock: type the count, use −/+, or add a delivery (+10 / +50 / +100). */
function StockEditor({ product, onClose, onSaved }: { product: Product; onClose: () => void; onSaved: (p: Product) => void }) {
	const current = Number(product.stock) || 0;
	const [value, setValue] = useState(String(current));
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const next = Number(value);
	const valid = value.trim() !== "" && Number.isInteger(next) && next >= 0;
	const change = valid ? next - current : 0;
	const bump = (by: number) => setValue((v) => String(Math.max(0, (Number.isInteger(Number(v)) ? Number(v) : current) + by)));

	// Esc closes; the page behind doesn't scroll.
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && !saving && onClose();
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		document.addEventListener("keydown", onKey);
		return () => {
			document.body.style.overflow = prev;
			document.removeEventListener("keydown", onKey);
		};
	}, [onClose, saving]);

	async function save(e: React.FormEvent) {
		e.preventDefault();
		if (!valid || saving) return;
		if (change === 0) return onClose();
		setSaving(true);
		setError("");
		try {
			const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
				method: "PUT",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ stock: next }),
			});
			const data = await res.json().catch(() => null);
			if (!res.ok) throw new Error(data?.error || "Couldn't update the stock");
			onSaved({ ...product, stock: Number(data?.stock ?? next) });
		} catch (err) {
			setError(err instanceof Error ? err.message : "Couldn't update the stock");
			setSaving(false);
		}
	}

	const level = valid ? stockLevel(next) : null;

	return (
		<div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => !saving && onClose()}>
			<form
				role="dialog"
				aria-modal="true"
				aria-labelledby="stock-editor-title"
				onSubmit={save}
				onClick={(e) => e.stopPropagation()}
				className="w-full max-w-md overflow-hidden rounded-t-2xl bg-white shadow-2xl ring-1 ring-slate-900/5 sm:rounded-2xl"
			>
				<div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
					<div className="min-w-0">
						<h2 id="stock-editor-title" className="text-xl font-bold text-slate-900">Update stock</h2>
						<p className="mt-0.5 truncate text-sm text-slate-500">
							{product.name}
							{product.pack_size ? ` · ${product.pack_size}` : ""}
							{product.brand ? ` · ${product.brand}` : ""}
						</p>
					</div>
					<button type="button" onClick={onClose} disabled={saving} aria-label="Close" className="-mr-2 shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
						<svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
							<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
						</svg>
					</button>
				</div>

				<div className="space-y-5 px-5 py-5 sm:px-6">
					<div>
						<label htmlFor="stock-input" className="mb-1.5 block text-sm font-semibold text-slate-700">
							Units in stock
						</label>
						<div className="flex items-stretch gap-2">
							<button type="button" onClick={() => bump(-1)} aria-label="One less" className="h-12 w-12 shrink-0 rounded-xl border border-slate-300 bg-white text-xl font-semibold text-slate-700 transition hover:bg-slate-100">
								−
							</button>
							<input
								id="stock-input"
								type="number"
								inputMode="numeric"
								min={0}
								step={1}
								autoFocus
								value={value}
								onChange={(e) => setValue(e.target.value)}
								onFocus={(e) => e.currentTarget.select()}
								className={`h-12 min-w-0 flex-1 rounded-xl border bg-white px-3 text-center text-xl font-bold tabular-nums text-slate-900 shadow-sm focus:outline-none focus:ring-4 ${valid ? "border-slate-300 focus:border-primary focus:ring-primary/15" : "border-red-400 focus:ring-red-100"}`}
							/>
							<button type="button" onClick={() => bump(1)} aria-label="One more" className="h-12 w-12 shrink-0 rounded-xl border border-slate-300 bg-white text-xl font-semibold text-slate-700 transition hover:bg-slate-100">
								+
							</button>
						</div>
						{!valid && <p className="mt-1.5 text-sm text-red-600">Enter a whole number, 0 or more.</p>}
					</div>

					<div>
						<p className="mb-2 text-sm font-semibold text-slate-700">New delivery? Add:</p>
						<div className="flex flex-wrap gap-2">
							{[10, 50, 100].map((n) => (
								<button key={n} type="button" onClick={() => bump(n)} className="h-9 rounded-full bg-primary/10 px-4 text-sm font-semibold text-primary transition hover:bg-primary/15">
									+{n}
								</button>
							))}
							<button type="button" onClick={() => setValue(String(current))} className="h-9 rounded-full px-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-100">
								Reset
							</button>
						</div>
					</div>

					<div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm">
						<span className="text-slate-500">
							Was <span className="font-semibold tabular-nums text-slate-800">{current}</span>
						</span>
						<span className="font-semibold tabular-nums text-slate-900">
							Now {valid ? next : "–"}
							{valid && change !== 0 && (
								<span className={`ml-1.5 ${change > 0 ? "text-emerald-600" : "text-red-600"}`}>
									({change > 0 ? "+" : ""}
									{change})
								</span>
							)}
						</span>
						{level && (
							<span
								className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
									level === "out" ? "bg-red-100 text-red-800" : level === "low" ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"
								}`}
							>
								{level === "out" ? "Out of Stock" : level === "low" ? "Low Stock" : "In Stock"}
							</span>
						)}
					</div>

					{error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
				</div>

				<div className="flex gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:justify-end sm:px-6">
					<button type="button" onClick={onClose} disabled={saving} className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-5 font-semibold text-slate-700 transition hover:bg-slate-100 sm:flex-none">
						Cancel
					</button>
					<button type="submit" disabled={!valid || saving} className="btn btn-primary flex-1 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:px-8">
						{saving ? "Saving…" : "Save stock"}
					</button>
				</div>
			</form>
		</div>
	);
}

export default function AdminInventoryPage() {
	return (
		<Suspense fallback={
			<div className="max-w-wrap container-px py-12">
				<div className="card p-12 text-center">
					<p className="text-(--color-muted)">Loading inventory...</p>
				</div>
			</div>
		}>
			<AdminInventoryContent />
		</Suspense>
	);
}

