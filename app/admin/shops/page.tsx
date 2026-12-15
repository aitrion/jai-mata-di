"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import { Shop } from "@/lib/types";
import Pagination from "@/components/Pagination";
import PageHeader from "@/components/admin/PageHeader";
import SearchBar from "@/components/admin/SearchBar";
import PaginationInfo from "@/components/admin/PaginationInfo";
import PageSizeSelector from "@/components/admin/PageSizeSelector";

function AdminShopsContent() {
	const searchParams = useSearchParams();
	const { notify } = useToast();
	const [shops, setShops] = useState<Shop[]>([]);
	const [loading, setLoading] = useState(true);
	const [showModal, setShowModal] = useState(false);
	const [editingShop, setEditingShop] = useState<Shop | null>(null);
	const [pagination, setPagination] = useState({
		page: 1,
		pageSize: 20,
		totalPages: 1,
		totalCount: 0,
	});
	const [formData, setFormData] = useState({
		name: "",
		owner_name: "",
		phone: "",
		address: "",
		gst_number: "",
	});

	const currentPage = Number(searchParams.get("page")) || 1;
	const currentPageSize = Number(searchParams.get("pageSize")) || 20;
	const currentSearch = searchParams.get("search") || "";


	const fetchShops = useCallback(async () => {
		try {
			setLoading(true);
			const params = new URLSearchParams({
				page: currentPage.toString(),
				pageSize: currentPageSize.toString(),
			});
			if (currentSearch) params.append("search", currentSearch);

			const res = await fetch(`/api/admin/shops?${params.toString()}`);
			if (res.ok) {
				const data = await res.json();
				setShops(data.items || []);
				setPagination({
					page: data.page || 1,
					pageSize: data.pageSize || 20,
					totalPages: data.totalPages || 1,
					totalCount: data.totalCount || 0,
				});
			} else {
				notify("Failed to fetch shops");
			}
		} catch {
			notify("Error loading shops");
		} finally {
			setLoading(false);
		}
	}, [currentPage, currentPageSize, currentSearch, notify]);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- fetches data for the current URL; the loader shows a spinner, then fills the list
		fetchShops();
	}, [fetchShops]);

	// Search handled by SearchBar component

	function openCreateModal() {
		setEditingShop(null);
		setFormData({
			name: "",
			owner_name: "",
			phone: "",
			address: "",
			gst_number: "",
		});
		setShowModal(true);
	}

	function openEditModal(shop: Shop) {
		setEditingShop(shop);
		setFormData({
			name: shop.name,
			owner_name: shop.owner_name,
			phone: shop.phone,
			address: shop.address,
			gst_number: shop.gst_number || "",
		});
		setShowModal(true);
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		try {
			let res;
			if (editingShop) {
				res = await fetch(`/api/admin/shops/${editingShop.id}`, {
					method: "PUT",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(formData),
				});
			} else {
				res = await fetch("/api/admin/shops", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(formData),
				});
			}

			if (res.ok) {
				notify(editingShop ? "Shop updated successfully" : "Shop created successfully");
				setShowModal(false);
				fetchShops();
			} else {
				const error = await res.json();
				notify(error.error || "Failed to save shop");
			}
		} catch {
			notify("Error saving shop");
	}
	}

	async function handleDelete(id: string) {
		if (!confirm("Are you sure you want to delete this shop?")) return;

		try {
			const res = await fetch(`/api/admin/shops/${id}`, {
				method: "DELETE",
			});

			if (res.ok) {
				notify("Shop deleted successfully");
				fetchShops();
			} else {
				notify("Failed to delete shop");
			}
		} catch {
			notify("Error deleting shop");
		}
	}

	return (
		<div className="max-w-wrap container-px py-12">
			<PageHeader
				title="Shops"
				subtitle="Manage registered shops and customers"
				action={
				<button onClick={openCreateModal} className="btn btn-primary">
					<svg xmlns="http://www.w3.org/2000/svg" className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
						<path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
					</svg>
					Add Shop
				</button>
				}
			/>

			<SearchBar
				currentSearch={currentSearch}
				placeholder="Search shops by name, owner, phone, or address..."
				basePath="/admin/shops"
			/>

			{loading ? (
				<div className="flex items-center justify-center py-12">
					<p className="text-(--color-muted)">Loading shops...</p>
				</div>
			) : shops.length === 0 ? (
				<div className="card p-12 text-center">
					<p className="text-(--color-muted)">No shops found. Create your first shop to get started.</p>
				</div>
			) : (
				<>
					<div className="mb-4 flex items-center justify-between">
						<PaginationInfo
							page={pagination.page}
							pageSize={pagination.pageSize}
							totalCount={pagination.totalCount}
							itemLabel="shops"
						/>
						<PageSizeSelector currentPageSize={currentPageSize} />
					</div>
				<div className="card overflow-hidden p-0">
					<div className="overflow-x-auto">
						<table className="w-full table-auto" role="table" aria-label="Shops list">
							<thead className="bg-(--surface-2)">
								<tr className="text-left text-sm font-semibold text-(--color-darktext)">
									<th scope="col" className="px-6 py-4">Name</th>
									<th scope="col" className="px-6 py-4">Owner</th>
									<th scope="col" className="px-6 py-4">Contact</th>
									<th scope="col" className="px-6 py-4">Email</th>
									<th scope="col" className="px-6 py-4">GST</th>
									<th scope="col" className="px-6 py-4">Status</th>
									<th scope="col" className="px-6 py-4 text-right">Actions</th>
					</tr>
				</thead>
				<tbody>
								{shops.map((s) => (
									<tr key={s.id} className="border-b border-(--color-border-light) transition-colors hover:bg-(--surface-2)/50">
										<td className="px-6 py-4 font-medium text-(--color-darktext)">{s.name}</td>
										<td className="px-6 py-4">{s.owner_name}</td>
										<td className="px-6 py-4">
											<div className="flex flex-col gap-1">
												<a href={`tel:${s.phone}`} className="text-(--color-primary) hover:underline">
													{s.phone}
												</a>
												{s.address && (
													<span className="text-xs text-(--color-muted) line-clamp-1">{s.address}</span>
												)}
											</div>
										</td>
										<td className="px-6 py-4">
											{s.email ? (
												<a href={`mailto:${s.email}`} className="text-(--color-primary) hover:underline">
													{s.email}
												</a>
											) : (
												<span className="text-(--color-muted)">-</span>
											)}
										</td>
										<td className="px-6 py-4">{s.gst_number || "-"}</td>
										<td className="px-6 py-4">
											{s.userId ? (
												<span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">
													<svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
														<path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
													</svg>
													Registered
												</span>
											) : (
												<span className="inline-flex rounded-full bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-600">
													Manual
												</span>
											)}
										</td>
										<td className="px-6 py-4">
											<div className="flex items-center justify-end gap-2">
												{s.email && (
													<a
														href={`mailto:${s.email}`}
														className="rounded-lg px-3 py-1.5 text-sm font-medium text-(--color-primary) transition-colors hover:bg-(--surface-2)"
														aria-label={`Email ${s.name}`}
														title={`Email ${s.email}`}
													>
														<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
															<path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
														</svg>
													</a>
												)}
												<a
													href={`tel:${s.phone}`}
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-(--color-primary) transition-colors hover:bg-(--surface-2)"
													aria-label={`Call ${s.phone}`}
													title={`Call ${s.phone}`}
												>
													<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
														<path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
													</svg>
												</a>
												<Link
													href={`/admin/shops/${s.id}`}
													className="rounded-lg px-3 py-1.5 text-sm font-semibold text-(--color-primary) transition-colors hover:bg-(--surface-2)"
													title={`Bills, payments and balance of ${s.name}`}
												>
													Khata
												</Link>
												<button
													onClick={() => openEditModal(s)}
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-(--color-primary) transition-colors hover:bg-(--surface-2)"
													aria-label={`Edit ${s.name}`}
												>
													<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
														<path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
													</svg>
												</button>
												<button
													onClick={() => handleDelete(s.id)}
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
													aria-label={`Delete ${s.name}`}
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
								basePath="/admin/shops"
								params={{
									search: currentSearch || undefined,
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
					<div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
						<div className="mb-6 flex items-center justify-between">
							<h2 className="text-2xl font-bold text-(--color-darktext)">
								{editingShop ? "Edit Shop" : "Create Shop"}
							</h2>
							<button
								onClick={() => setShowModal(false)}
								className="rounded-lg p-2 text-(--color-muted) transition-colors hover:bg-(--surface-2)"
							>
								<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
									<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
								</svg>
							</button>
						</div>

						<form onSubmit={handleSubmit} className="space-y-5">
							<div className="grid gap-5 sm:grid-cols-2">
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-(--color-darktext)">
										Shop Name <span className="text-red-500">*</span>
									</label>
									<input
										type="text"
										value={formData.name}
										onChange={(e) => setFormData({ ...formData, name: e.target.value })}
										placeholder="Enter shop name"
										className="w-full rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-3 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring)"
										required
									/>
								</div>
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-(--color-darktext)">
										Owner Name <span className="text-red-500">*</span>
									</label>
									<input
										type="text"
										value={formData.owner_name}
										onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
										placeholder="Enter owner name"
										className="w-full rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-3 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring)"
										required
									/>
								</div>
							</div>
							<div className="space-y-2">
								<label className="block text-sm font-semibold text-(--color-darktext)">
									Phone Number <span className="text-red-500">*</span>
								</label>
								<input
									type="tel"
									value={formData.phone}
									onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
									placeholder="+91 12345 67890"
									className="w-full rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-3 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring)"
									required
								/>
							</div>
							<div className="space-y-2">
								<label className="block text-sm font-semibold text-(--color-darktext)">
									Address <span className="text-red-500">*</span>
								</label>
								<textarea
									value={formData.address}
									onChange={(e) => setFormData({ ...formData, address: e.target.value })}
									rows={3}
									placeholder="Enter shop address"
									className="w-full rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-3 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring) resize-none"
									required
								/>
							</div>
							<div className="space-y-2">
								<label className="block text-sm font-semibold text-(--color-darktext)">
									GST Number <span className="font-normal text-(--color-muted)">(optional)</span>
								</label>
								<input
									type="text"
									value={formData.gst_number}
									onChange={(e) => setFormData({ ...formData, gst_number: e.target.value })}
									placeholder="Enter GST number"
									className="w-full rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-3 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring)"
								/>
							</div>
							<div className="flex gap-3 pt-4">
								<button type="submit" className="btn btn-primary flex-1">
									{editingShop ? "Update Shop" : "Create Shop"}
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

export default function AdminShopsPage() {
	return (
		<Suspense fallback={
			<div className="max-w-wrap container-px py-12">
				<div className="card p-12 text-center">
					<p className="text-(--color-muted)">Loading shops...</p>
				</div>
			</div>
		}>
			<AdminShopsContent />
		</Suspense>
	);
}
