"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import { Order, Shop, Product } from "@/lib/types";
import Pagination from "@/components/Pagination";
import PageHeader from "@/components/admin/PageHeader";
import SearchBar from "@/components/admin/SearchBar";
import PaginationInfo from "@/components/admin/PaginationInfo";
import PageSizeSelector from "@/components/admin/PageSizeSelector";
import { formatINR } from "@/lib/billing";

/* Order form styles (plain Tailwind colours, so they always render). */
const fieldCls =
	"h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-[15px] text-slate-900 shadow-sm transition placeholder:text-slate-400 hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15";
const labelCls = "mb-1.5 block text-sm font-semibold text-slate-700";

const STATUS_DOT: Record<Order["status"], string> = {
	pending: "bg-amber-400",
	confirmed: "bg-sky-500",
	shipped: "bg-indigo-500",
	delivered: "bg-emerald-500",
	cancelled: "bg-rose-500",
};

function AdminOrdersContent() {
	const searchParams = useSearchParams();
	const { notify } = useToast();
	const [orders, setOrders] = useState<(Order & { bill?: { id: string; billNumber: string } | null })[]>([]);
	const [shops, setShops] = useState<Shop[]>([]);
	const [products, setProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);
	const [showModal, setShowModal] = useState(false);
	const [editingOrder, setEditingOrder] = useState<Order | null>(null);
	const [saving, setSaving] = useState(false);
	const [pagination, setPagination] = useState({
		page: 1,
		pageSize: 20,
		totalPages: 1,
		totalCount: 0,
	});
	const [formData, setFormData] = useState({
		shopId: "",
		items: [{ productId: "", qty: "1", price: "0" }],
		status: "pending" as Order["status"],
	});

	const currentPage = Number(searchParams.get("page")) || 1;
	const currentPageSize = Number(searchParams.get("pageSize")) || 20;
	const currentStatus = searchParams.get("status") as Order["status"] | null;
	const currentSearch = searchParams.get("search") || "";


	const fetchData = useCallback(async () => {
		try {
			setLoading(true);
			const params = new URLSearchParams({
				page: currentPage.toString(),
				pageSize: currentPageSize.toString(),
			});
			if (currentStatus) params.append("status", currentStatus);
			if (currentSearch) params.append("search", currentSearch);

			const [ordersRes, shopsRes, productsRes] = await Promise.all([
				fetch(`/api/admin/orders?${params.toString()}`),
				// Every shop (the API's normal page sizes stop at 100), and products without their photos.
				fetch("/api/admin/shops?all=1"),
				fetch("/api/admin/products?pageSize=1000&lite=1"),
			]);

			if (ordersRes.ok) {
				const ordersData = await ordersRes.json();
				setOrders(ordersData.items || []);
				setPagination({
					page: ordersData.page || 1,
					pageSize: ordersData.pageSize || 20,
					totalPages: ordersData.totalPages || 1,
					totalCount: ordersData.totalCount || 0,
				});
			}

			if (shopsRes.ok) {
				const shopsData = await shopsRes.json();
				setShops(shopsData.items || []);
			}

			if (productsRes.ok) {
				const productsData = await productsRes.json();
				setProducts(productsData.items || []);
			}
		} catch {
			notify("Error loading data");
		} finally {
			setLoading(false);
		}
	}, [currentPage, currentPageSize, currentStatus, currentSearch, notify]);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- fetches data for the current URL; the loader shows a spinner, then fills the list
		fetchData();
	}, [fetchData]);

	// Filter handled by SearchBar component

	function getShopName(shopId: string) {
		const shop = shops.find((s) => s.id === shopId);
		return shop ? shop.name : shopId;
	}


	function openCreateModal() {
		setEditingOrder(null);
		setFormData({
			shopId: "",
			items: [{ productId: "", qty: "1", price: "0" }],
			status: "pending",
		});
		setShowModal(true);
	}

	function openEditModal(order: Order) {
		setEditingOrder(order);
		setFormData({
			shopId: order.shopId,
			items: order.items.map((item) => ({
				productId: item.productId,
				qty: item.qty.toString(),
				price: item.price.toString(),
			})),
			status: order.status,
		});
		setShowModal(true);
	}

	const closeModal = () => setShowModal(false);

	// While the form is open: Esc closes it and the page behind doesn't scroll.
	useEffect(() => {
		if (!showModal) return;
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowModal(false);
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		document.addEventListener("keydown", onKey);
		return () => {
			document.body.style.overflow = prevOverflow;
			document.removeEventListener("keydown", onKey);
		};
	}, [showModal]);

	/** The server always prices orders from the product list, so show that price. */
	function rateOf(item: { productId: string; price: string }) {
		const product = products.find((p) => p.id === item.productId);
		return product ? Number(product.wholesale_price) || 0 : Number(item.price) || 0;
	}

	const orderTotal = formData.items.reduce((sum, i) => sum + rateOf(i) * (Number(i.qty) || 0), 0);

	function addItem() {
		setFormData({
			...formData,
			items: [...formData.items, { productId: "", qty: "1", price: "0" }],
		});
	}

	function removeItem(index: number) {
		setFormData({
			...formData,
			items: formData.items.filter((_, i) => i !== index),
		});
	}

	function updateItem(index: number, field: string, value: string) {
		const newItems = [...formData.items];
		newItems[index] = { ...newItems[index], [field]: value };
		
		// Auto-update price if product is selected
		if (field === "productId" && value) {
			const product = products.find((p) => p.id === value);
			if (product) {
				newItems[index].price = product.wholesale_price.toString();
			}
		}
		
		setFormData({ ...formData, items: newItems });
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (saving) return;
		setSaving(true);
		try {
			const orderData = {
				shopId: formData.shopId,
				items: formData.items.map((item) => ({
					productId: item.productId,
					qty: Number(item.qty),
					price: Number(item.price),
				})),
			};

			let res;
			if (editingOrder) {
				res = await fetch(`/api/admin/orders/${editingOrder.id}`, {
					method: "PUT",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ ...orderData, status: formData.status }),
				});
			} else {
				res = await fetch("/api/admin/orders", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(orderData),
				});
			}

			if (res.ok) {
				notify(editingOrder ? "Order updated successfully" : "Order created successfully");
				setShowModal(false);
				fetchData();
			} else {
				const error = await res.json();
				notify(error.error || "Failed to save order");
			}
		} catch {
			notify("Error saving order");
		} finally {
			setSaving(false);
		}
	}

	async function handleStatusUpdate(id: string, status: Order["status"]) {
		try {
			const res = await fetch(`/api/admin/orders/${id}`, {
				method: "PUT",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ status }),
			});

			if (res.ok) {
				notify("Order status updated successfully");
				fetchData();
			} else {
				notify("Failed to update order status");
			}
		} catch {
			notify("Error updating order status");
		}
	}

	async function handleDelete(id: string) {
		if (!confirm("Are you sure you want to delete this order?")) return;

		try {
			const res = await fetch(`/api/admin/orders/${id}`, {
				method: "DELETE",
			});

			if (res.ok) {
				notify("Order deleted successfully");
				fetchData();
			} else {
				notify("Failed to delete order");
			}
		} catch {
			notify("Error deleting order");
		}
	}

	const statusColors: Record<Order["status"], string> = {
		pending: "bg-yellow-100 text-yellow-800",
		confirmed: "bg-blue-100 text-blue-800",
		shipped: "bg-purple-100 text-purple-800",
		delivered: "bg-green-100 text-green-800",
		cancelled: "bg-red-100 text-red-800",
	};

	return (
		<div className="max-w-wrap container-px py-12">
			<PageHeader
				title="Orders"
				subtitle="Review and manage customer orders"
				action={
				<button onClick={openCreateModal} className="btn btn-primary">
					<svg xmlns="http://www.w3.org/2000/svg" className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
						<path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
					</svg>
					Create Order
				</button>
				}
			/>

			<SearchBar
				currentSearch={currentSearch}
				placeholder="Search by order no. (e.g. CCE681) or shop name, owner or phone..."
				basePath="/admin/orders"
				filterOptions={[
					{ value: "pending", label: "Pending" },
					{ value: "confirmed", label: "Confirmed" },
					{ value: "shipped", label: "Shipped" },
					{ value: "delivered", label: "Delivered" },
					{ value: "cancelled", label: "Cancelled" },
				]}
				currentFilter={currentStatus || ""}
				filterLabel="statuses"
				filterParamName="status"
			/>

			{loading ? (
				<div className="flex items-center justify-center py-12">
					<p className="text-(--color-muted)">Loading orders...</p>
				</div>
			) : orders.length === 0 ? (
				<div className="card p-12 text-center">
					<p className="text-(--color-muted)">
						{currentSearch || currentStatus ? "No orders match this search." : "No orders found. Create your first order to get started."}
					</p>
				</div>
			) : (
				<>
					<div className="mb-4 flex items-center justify-between">
						<PaginationInfo
							page={pagination.page}
							pageSize={pagination.pageSize}
							totalCount={pagination.totalCount}
							itemLabel="orders"
						/>
						<PageSizeSelector currentPageSize={currentPageSize} />
					</div>
				<div className="card overflow-hidden p-0">
					<div className="overflow-x-auto">
						<table className="w-full table-auto" role="table" aria-label="Orders list">
							<thead className="bg-(--surface-2)">
								<tr className="text-left text-sm font-semibold text-(--color-darktext)">
									<th scope="col" className="px-6 py-4">ID</th>
									<th scope="col" className="px-6 py-4">Shop</th>
									<th scope="col" className="px-6 py-4">Items</th>
									<th scope="col" className="px-6 py-4">Total</th>
									<th scope="col" className="px-6 py-4">Status</th>
									<th scope="col" className="px-6 py-4">Created</th>
									<th scope="col" className="px-6 py-4 text-right">Actions</th>
					</tr>
				</thead>
				<tbody>
								{orders.map((o) => (
									<tr key={o.id} className="border-b border-(--color-border-light) transition-colors hover:bg-(--surface-2)/50">
										<td className="px-6 py-4 font-mono text-sm text-(--color-muted)">{o.id.slice(0, 8)}...</td>
										<td className="px-6 py-4">{getShopName(o.shopId)}</td>
										<td className="px-6 py-4 text-sm text-(--color-muted)">{o.items.length} item(s)</td>
										<td className="px-6 py-4 font-semibold text-(--color-primary)">₹{o.total.toFixed(2)}</td>
										<td className="px-6 py-4">
											<select
												value={o.status}
												onChange={(e) => handleStatusUpdate(o.id, e.target.value as Order["status"])}
												className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusColors[o.status]}`}
											>
												<option value="pending">Pending</option>
												<option value="confirmed">Confirmed</option>
												<option value="shipped">Shipped</option>
												<option value="delivered">Delivered</option>
												<option value="cancelled">Cancelled</option>
											</select>
										</td>
										<td className="px-6 py-4 text-sm text-(--color-muted)">
											{new Date(o.createdAt).toLocaleDateString()}
										</td>
										<td className="px-6 py-4">
											<div className="flex items-center justify-end gap-2">
												{o.bill ? (
													<span className="whitespace-nowrap rounded-lg bg-emerald-50 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-700" title="Bill made from this order">
														{o.bill.billNumber}
													</span>
												) : (
													o.status !== "cancelled" && (
														<Link
															href={`/admin/bills?order=${o.id}`}
															className="whitespace-nowrap rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-white transition hover:opacity-90"
														>
															Make bill
														</Link>
													)
												)}
												<button
													onClick={() => openEditModal(o)}
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-(--color-primary) transition-colors hover:bg-(--surface-2)"
													aria-label={`Edit order ${o.id}`}
												>
													<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
														<path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
													</svg>
												</button>
												<button
													onClick={() => handleDelete(o.id)}
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
													aria-label={`Delete order ${o.id}`}
												>
													<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
														<path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
													</svg>
												</button>
											</div>
										</td>
						</tr>
					))}
				</tbody>
			</table>
					</div>
				</div>
					{pagination.totalPages > 1 && (
						<div className="mt-6">
							<Pagination
								page={pagination.page}
								totalPages={pagination.totalPages}
								basePath="/admin/orders"
								params={{
									status: currentStatus || undefined,
									search: currentSearch || undefined,
									pageSize: currentPageSize,
								}}
							/>
						</div>
					)}
				</>
			)}

			{/* Create / edit order */}
			{showModal && (
				<div
					className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 backdrop-blur-sm sm:items-center sm:p-4"
					onClick={closeModal}
				>
					<div
						role="dialog"
						aria-modal="true"
						aria-labelledby="order-modal-title"
						className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl shadow-slate-900/20 ring-1 ring-slate-900/5 sm:rounded-2xl"
						onClick={(e) => e.stopPropagation()}
					>
						<form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
							{/* Header */}
							<div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-7 sm:py-5">
								<div className="flex min-w-0 items-center gap-3">
									<span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex" aria-hidden>
										<svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
											<path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
										</svg>
									</span>
									<div className="min-w-0">
										<h2 id="order-modal-title" className="text-xl font-bold text-slate-900 sm:text-2xl">
											{editingOrder ? "Edit order" : "Create order"}
										</h2>
										<p className="mt-0.5 truncate text-sm text-slate-500">
											{editingOrder ? `Order #${editingOrder.id.slice(-6).toUpperCase()}` : "Pick the shop, then add the products."}
										</p>
									</div>
								</div>
								<button
									type="button"
									onClick={closeModal}
									aria-label="Close"
									className="-mr-2 shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
								>
									<svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
										<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
									</svg>
								</button>
							</div>

							{/* Body (scrolls; header and footer stay put) */}
							<div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
								<div className={`grid gap-4 ${editingOrder ? "sm:grid-cols-2" : ""}`}>
									<div className="min-w-0">
										<label htmlFor="order-shop" className={labelCls}>
											Shop <span className="text-red-500">*</span>
										</label>
										<select
											id="order-shop"
											value={formData.shopId}
											onChange={(e) => setFormData({ ...formData, shopId: e.target.value })}
											className={`${fieldCls} w-full`}
											required
										>
											<option value="">Select a shop</option>
											{shops.map((shop) => (
												<option key={shop.id} value={shop.id}>
													{shop.name}
												</option>
											))}
										</select>
									</div>
									{editingOrder && (
										<div className="min-w-0">
											<label htmlFor="order-status" className={labelCls}>
												Status
											</label>
											<div className="relative">
												<span className={`pointer-events-none absolute left-3.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full ${STATUS_DOT[formData.status]}`} aria-hidden />
												<select
													id="order-status"
													value={formData.status}
													onChange={(e) => setFormData({ ...formData, status: e.target.value as Order["status"] })}
													className={`${fieldCls} w-full pl-9`}
												>
													<option value="pending">Pending</option>
													<option value="confirmed">Confirmed</option>
													<option value="shipped">Shipped</option>
													<option value="delivered">Delivered</option>
													<option value="cancelled">Cancelled</option>
												</select>
											</div>
										</div>
									)}
								</div>

								<section aria-labelledby="order-items-title">
									<div className="mb-3 flex items-center justify-between gap-3">
										<h3 id="order-items-title" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
											Order items <span className="text-red-500">*</span>
											<span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">{formData.items.length}</span>
										</h3>
										<button
											type="button"
											onClick={addItem}
											className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary transition hover:bg-primary/15"
										>
											<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden>
												<path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
											</svg>
											Add item
										</button>
									</div>

									{/* Column titles (wider screens) */}
									<div className="mb-2 hidden items-center gap-3 px-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400 sm:flex">
										<span className="min-w-0 flex-1">Product</span>
										<span className="w-20 text-center">Qty</span>
										<span className="w-32 text-right">Amount</span>
										<span className="w-9" aria-hidden />
									</div>

									<ul className="space-y-2.5">
										{formData.items.map((item, index) => {
											const rate = rateOf(item);
											const qty = Number(item.qty) || 0;
											return (
												<li key={index} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 transition hover:border-slate-300 sm:p-3.5">
													<div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
														<select
															aria-label={`Product ${index + 1}`}
															value={item.productId}
															onChange={(e) => updateItem(index, "productId", e.target.value)}
															className={`${fieldCls} w-full min-w-0 sm:w-auto sm:flex-1`}
															required
														>
															<option value="">Select product</option>
															{products.map((product) => (
																<option key={product.id} value={product.id}>
																	{product.name} · ₹{product.wholesale_price.toFixed(2)}
																</option>
															))}
														</select>
														<input
															type="number"
															inputMode="numeric"
															aria-label={`Quantity of product ${index + 1}`}
															value={item.qty}
															onChange={(e) => updateItem(index, "qty", e.target.value)}
															placeholder="Qty"
															min="1"
															step="1"
															className={`${fieldCls} w-20 shrink-0 px-2 text-center`}
															required
														/>
														<div className="min-w-0 flex-1 text-right sm:w-32 sm:flex-none">
															<div className="truncate font-semibold tabular-nums text-slate-900">{formatINR(rate * qty)}</div>
															<div className="truncate text-xs tabular-nums text-slate-500">{rate > 0 ? `${formatINR(rate)} each` : "Pick a product"}</div>
														</div>
														<button
															type="button"
															onClick={() => removeItem(index)}
															aria-label={`Remove product ${index + 1}`}
															className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 ${formData.items.length > 1 ? "" : "invisible"}`}
														>
															<svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
																<path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
															</svg>
														</button>
													</div>
												</li>
											);
										})}
									</ul>
								</section>
							</div>

							{/* Footer: total and actions */}
							<div className="flex flex-col gap-4 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
								<div>
									<div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Order total</div>
									<div className="text-2xl font-bold tabular-nums text-slate-900">{formatINR(orderTotal)}</div>
									<div className="text-xs text-slate-500">Prices come from the product list.</div>
								</div>
								<div className="flex gap-3">
									<button
										type="button"
										onClick={closeModal}
										className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-5 font-semibold text-slate-700 transition hover:bg-slate-100 sm:flex-none"
									>
										Cancel
									</button>
									<button type="submit" disabled={saving} className="btn btn-primary flex-1 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:px-8">
										{saving ? "Saving…" : editingOrder ? "Update order" : "Create order"}
									</button>
								</div>
							</div>
						</form>
					</div>
				</div>
			)}
		</div>
	);
}

export default function AdminOrdersPage() {
	return (
		<Suspense fallback={
			<div className="max-w-wrap container-px py-12">
				<div className="card p-12 text-center">
					<p className="text-(--color-muted)">Loading orders...</p>
				</div>
			</div>
		}>
			<AdminOrdersContent />
		</Suspense>
	);
}
