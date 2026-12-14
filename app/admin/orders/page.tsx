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

function AdminOrdersContent() {
	const searchParams = useSearchParams();
	const { notify } = useToast();
	const [orders, setOrders] = useState<(Order & { bill?: { id: string; billNumber: string } | null })[]>([]);
	const [shops, setShops] = useState<Shop[]>([]);
	const [products, setProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);
	const [showModal, setShowModal] = useState(false);
	const [editingOrder, setEditingOrder] = useState<Order | null>(null);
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


	const fetchData = useCallback(async () => {
		try {
			setLoading(true);
			const params = new URLSearchParams({
				page: currentPage.toString(),
				pageSize: currentPageSize.toString(),
			});
			if (currentStatus) params.append("status", currentStatus);

			const [ordersRes, shopsRes, productsRes] = await Promise.all([
				fetch(`/api/admin/orders?${params.toString()}`),
				fetch("/api/admin/shops?pageSize=1000"),
				fetch("/api/admin/products?pageSize=1000"),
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
	}, [currentPage, currentPageSize, currentStatus, notify]);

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
				placeholder="Filter orders by status..."
				basePath="/admin/orders"
				filterOptions={[
					{ value: "", label: "All Statuses" },
					{ value: "pending", label: "Pending" },
					{ value: "confirmed", label: "Confirmed" },
					{ value: "shipped", label: "Shipped" },
					{ value: "delivered", label: "Delivered" },
					{ value: "cancelled", label: "Cancelled" },
				]}
				currentFilter={currentStatus || ""}
				filterLabel="Status"
				filterParamName="status"
			/>

			{loading ? (
				<div className="flex items-center justify-center py-12">
					<p className="text-[--color-muted]">Loading orders...</p>
				</div>
			) : orders.length === 0 ? (
				<div className="card p-12 text-center">
					<p className="text-[--color-muted]">No orders found. Create your first order to get started.</p>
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
							<thead className="bg-[--surface-2]">
								<tr className="text-left text-sm font-semibold text-[--color-darktext]">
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
									<tr key={o.id} className="border-b border-[--color-border-light] transition-colors hover:bg-[--surface-2]/50">
										<td className="px-6 py-4 font-mono text-sm text-[--color-muted]">{o.id.slice(0, 8)}...</td>
										<td className="px-6 py-4">{getShopName(o.shopId)}</td>
										<td className="px-6 py-4 text-sm text-[--color-muted]">{o.items.length} item(s)</td>
										<td className="px-6 py-4 font-semibold text-[--color-primary]">₹{o.total.toFixed(2)}</td>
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
										<td className="px-6 py-4 text-sm text-[--color-muted]">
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
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-[--color-primary] transition-colors hover:bg-[--surface-2]"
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
									pageSize: currentPageSize,
								}}
							/>
						</div>
					)}
				</>
			)}

			{/* Modal */}
			{showModal && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowModal(false)}>
					<div className="card max-h-[90vh] w-full max-w-3xl overflow-y-auto p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
						<div className="mb-6 flex items-center justify-between">
							<h2 className="text-2xl font-bold text-[--color-darktext]">
								{editingOrder ? "Edit Order" : "Create Order"}
							</h2>
							<button
								onClick={() => setShowModal(false)}
								className="rounded-lg p-2 text-[--color-muted] transition-colors hover:bg-[--surface-2]"
							>
								<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
									<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
								</svg>
							</button>
						</div>

						<form onSubmit={handleSubmit} className="space-y-5">
							<div className="grid gap-5 sm:grid-cols-2">
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-[--color-darktext]">
										Shop <span className="text-red-500">*</span>
									</label>
									<select
										value={formData.shopId}
										onChange={(e) => setFormData({ ...formData, shopId: e.target.value })}
										className="w-full rounded-lg border-2 border-[--color-border-light] bg-white px-4 py-3 text-[--color-darktext] transition-all duration-200 focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring]"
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
									<div className="space-y-2">
										<label className="block text-sm font-semibold text-[--color-darktext]">Status</label>
										<select
											value={formData.status}
											onChange={(e) => setFormData({ ...formData, status: e.target.value as Order["status"] })}
											className="w-full rounded-lg border-2 border-[--color-border-light] bg-white px-4 py-3 text-[--color-darktext] transition-all duration-200 focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring]"
										>
											<option value="pending">Pending</option>
											<option value="confirmed">Confirmed</option>
											<option value="shipped">Shipped</option>
											<option value="delivered">Delivered</option>
											<option value="cancelled">Cancelled</option>
										</select>
									</div>
								)}
							</div>

							<div className="space-y-3">
								<div className="flex items-center justify-between">
									<label className="block text-sm font-semibold text-[--color-darktext]">
										Order Items <span className="text-red-500">*</span>
									</label>
									<button
										type="button"
										onClick={addItem}
										className="text-sm font-medium text-[--color-primary] hover:underline"
									>
										+ Add Item
									</button>
								</div>
								{formData.items.map((item, index) => (
									<div key={index} className="grid gap-3 rounded-lg border-2 border-[--color-border-light] p-4 sm:grid-cols-4">
										<select
											value={item.productId}
											onChange={(e) => updateItem(index, "productId", e.target.value)}
											className="sm:col-span-2 rounded-lg border-2 border-[--color-border-light] bg-white px-3 py-2 text-sm text-[--color-darktext] focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring]"
											required
										>
											<option value="">Select product</option>
											{products.map((product) => (
												<option key={product.id} value={product.id}>
													{product.name} - ₹{product.wholesale_price.toFixed(2)}
												</option>
											))}
										</select>
										<input
											type="number"
											value={item.qty}
											onChange={(e) => updateItem(index, "qty", e.target.value)}
											placeholder="Qty"
											min="1"
											className="rounded-lg border-2 border-[--color-border-light] bg-white px-3 py-2 text-sm text-[--color-darktext] focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring]"
											required
										/>
										<div className="flex items-center gap-2">
											<input
												type="number"
												step="0.01"
												value={item.price}
												onChange={(e) => updateItem(index, "price", e.target.value)}
												placeholder="Price"
												className="flex-1 rounded-lg border-2 border-[--color-border-light] bg-white px-3 py-2 text-sm text-[--color-darktext] focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring]"
												required
											/>
											{formData.items.length > 1 && (
												<button
													type="button"
													onClick={() => removeItem(index)}
													className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50"
												>
													<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
														<path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
													</svg>
												</button>
											)}
										</div>
									</div>
								))}
							</div>

							<div className="flex gap-3 pt-4">
								<button type="submit" className="btn btn-primary flex-1">
									{editingOrder ? "Update Order" : "Create Order"}
								</button>
								<button
									type="button"
									onClick={() => setShowModal(false)}
									className="btn btn-outline"
								>
									Cancel
								</button>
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
					<p className="text-[--color-muted]">Loading orders...</p>
				</div>
			</div>
		}>
			<AdminOrdersContent />
		</Suspense>
	);
}
