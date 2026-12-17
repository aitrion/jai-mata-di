"use client";

import { useEffect, useRef, useState, Suspense, useCallback } from "react";
import CategoryPicker from "@/components/admin/CategoryPicker";
import MonthYearInput from "@/components/admin/MonthYearInput";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import { Product } from "@/lib/types";
import Pagination from "@/components/Pagination";
import PageHeader from "@/components/admin/PageHeader";
import SearchBar from "@/components/admin/SearchBar";
import PaginationInfo from "@/components/admin/PaginationInfo";
import PageSizeSelector from "@/components/admin/PageSizeSelector";
import { CardDetail, MobileCard, MobileList, cardAction, cardActionDanger } from "@/components/admin/MobileList";

const EMPTY_FORM = {
	name: "",
	brand: "",
	manufacturer: "",
	pack_size: "",
	mrp: "",
	wholesale_price: "",
	min_order_qty: "1",
	licence_no: "",
	batch_no: "",
	description: "",
	images: "",
	categories: "",
	stock: "",
	/** "YYYY-MM" */
	manufacturing_date: "",
	/** "YYYY-MM" */
	expiry_date: "",
};

/** "2026-12" (or an older "2026-12-14") → "12/2026"; anything else → "". */
const monthLabel = (value?: string) => (value && /^\d{4}-\d{2}/.test(value) ? `${value.slice(5, 7)}/${value.slice(0, 4)}` : "");

const stockPill = (stock: number) =>
	`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${stock > 50 ? "bg-green-100 text-green-800" : stock > 10 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"}`;

/** "2026-12" or an older full date "2026-12-14" → "2026-12"; anything else → "". */
const toMonth = (value?: string) => (value && /^\d{4}-\d{2}/.test(value) ? value.slice(0, 7) : "");

function AdminProductsContent() {
	const searchParams = useSearchParams();
	const { notify } = useToast();
	const [products, setProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);
	const [showModal, setShowModal] = useState(false);
	const [editingProduct, setEditingProduct] = useState<Product | null>(null);
	const [uploadedImages, setUploadedImages] = useState<string[]>([]);
	const [uploading, setUploading] = useState(false);
	const [pagination, setPagination] = useState({
		page: 1,
		pageSize: 20,
		totalPages: 1,
		totalCount: 0,
	});
	const [formData, setFormData] = useState(EMPTY_FORM);
	// Saving: the button is disabled so a second click can't add the product twice.
	const [saving, setSaving] = useState(false);
	const savingRef = useRef(false);
	/** Name of the existing product that already uses the typed name, if any. */
	const [nameTaken, setNameTaken] = useState<string | null>(null);
	const editingId = editingProduct?.id;

	const currentPage = Number(searchParams.get("page")) || 1;
	const currentPageSize = Number(searchParams.get("pageSize")) || 20;
	const currentSearch = searchParams.get("search") || "";
	const currentCategory = searchParams.get("category") || "";


	const fetchProducts = useCallback(async () => {
		try {
			setLoading(true);
			const params = new URLSearchParams({
				page: currentPage.toString(),
				pageSize: currentPageSize.toString(),
			});
			if (currentSearch) params.append("search", currentSearch);
			if (currentCategory) params.append("category", currentCategory);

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
				notify("Failed to fetch products");
			}
		} catch {
			notify("Error loading products");
		} finally {
			setLoading(false);
		}
	}, [currentPage, currentPageSize, currentSearch, currentCategory, notify]);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- fetches data for the current URL; the loader shows a spinner, then fills the list
		fetchProducts();
	}, [fetchProducts]);

	// While the name is typed, check whether a product already uses it (the server checks again on save).
	useEffect(() => {
		if (!showModal) return;
		const name = formData.name.trim();
		const ctrl = new AbortController();
		const timer = setTimeout(async () => {
			if (!name) {
				setNameTaken(null);
				return;
			}
			try {
				const params = new URLSearchParams({ checkName: name });
				if (editingId) params.set("excludeId", editingId);
				const res = await fetch(`/api/admin/products?${params.toString()}`, { signal: ctrl.signal });
				if (res.ok) {
					const data = await res.json();
					setNameTaken(data.exists ? data.name : null);
				}
			} catch {
				// Cancelled by the next keystroke, or offline: saving checks again.
			}
		}, 350);
		return () => {
			clearTimeout(timer);
			ctrl.abort();
		};
	}, [formData.name, editingId, showModal]);

	const expiryBeforeMfg = !!(formData.manufacturing_date && formData.expiry_date && formData.expiry_date < formData.manufacturing_date);

	// Search handled by SearchBar component

	function openCreateModal() {
		setEditingProduct(null);
		setUploadedImages([]);
		setNameTaken(null);
		setFormData(EMPTY_FORM);
		setShowModal(true);
	}

	function openEditModal(product: Product) {
		setEditingProduct(product);
		setUploadedImages(product.images || []);
		setNameTaken(null);
		setFormData({
			name: product.name,
			brand: product.brand,
			manufacturer: product.manufacturer,
			pack_size: product.pack_size,
			mrp: product.mrp.toString(),
			wholesale_price: product.wholesale_price.toString(),
			min_order_qty: product.min_order_qty.toString(),
			licence_no: product.licence_no ?? "",
			batch_no: product.batch_no ?? "",
			description: product.description,
			images: product.images.join(", "),
			categories: product.categories.join(", "),
			stock: product.stock.toString(),
			manufacturing_date: toMonth(product.manufacturing_date),
			expiry_date: toMonth(product.expiry_date),
		});
		setShowModal(true);
	}

	async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
		const files = e.target.files;
		if (!files || files.length === 0) return;

		setUploading(true);
		try {
			const uploadPromises = Array.from(files).map(async (file) => {
				const formData = new FormData();
				formData.append("file", file);

				const res = await fetch("/api/admin/upload", {
					method: "POST",
					body: formData,
				});

				if (res.ok) {
					const data = await res.json();
					return data.url;
				} else {
					const error = await res.json();
					throw new Error(error.error || "Upload failed");
				}
			});

			const uploadedUrls = await Promise.all(uploadPromises);
			setUploadedImages((prev) => [...prev, ...uploadedUrls]);
			notify(`Successfully uploaded ${uploadedUrls.length} image(s)`);
		} catch (error) {
			console.error("Upload error:", error);
			notify(error instanceof Error ? error.message : "Failed to upload image");
		} finally {
			setUploading(false);
			// Reset file input
			e.target.value = "";
		}
	}

	function removeImage(index: number) {
		setUploadedImages((prev) => prev.filter((_, i) => i !== index));
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (savingRef.current) return; // already saving: ignore the second click
		if (nameTaken) {
			notify(`"${nameTaken}" is already in your products.`);
			return;
		}
		if (expiryBeforeMfg) {
			notify("Expiry can't be before the manufacturing month.");
			return;
		}
		savingRef.current = true;
		setSaving(true);
		try {
			// Combine uploaded images with manually entered images
			const manualImages = formData.images.split(",").map((s) => s.trim()).filter(Boolean);
			const allImages = [...uploadedImages, ...manualImages].filter(Boolean);

			const productData = {
				...formData,
				mrp: Number(formData.mrp),
				wholesale_price: Number(formData.wholesale_price),
				min_order_qty: Number(formData.min_order_qty),
				stock: Number(formData.stock),
				images: allImages,
				categories: formData.categories.split(",").map((s) => s.trim()).filter(Boolean),
				// "" clears a date when editing.
				manufacturing_date: formData.manufacturing_date,
				expiry_date: formData.expiry_date,
			};

			let res;
			if (editingProduct) {
				res = await fetch(`/api/admin/products/${editingProduct.id}`, {
					method: "PUT",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(productData),
				});
			} else {
				res = await fetch("/api/admin/products", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(productData),
				});
			}

			if (res.ok) {
				notify(editingProduct ? "Product updated successfully" : "Product created successfully");
				setShowModal(false);
				fetchProducts();
			} else {
				const error = await res.json().catch(() => ({}));
				notify(error.error || "Failed to save product");
			}
		} catch {
			notify("Error saving product");
		} finally {
			savingRef.current = false;
			setSaving(false);
		}
	}

	async function handleDelete(id: string) {
		if (!confirm("Are you sure you want to delete this product?")) return;

		try {
			const res = await fetch(`/api/admin/products/${id}`, {
				method: "DELETE",
			});

			if (res.ok) {
				notify("Product deleted successfully");
				fetchProducts();
			} else {
				notify("Failed to delete product");
			}
		} catch {
			notify("Error deleting product");
		}
	}

	return (
		<div className="max-w-wrap container-px py-12">
			<PageHeader
				title="Products"
				subtitle="Manage your product catalog"
				action={
				<button onClick={openCreateModal} className="btn btn-primary">
					<svg xmlns="http://www.w3.org/2000/svg" className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
						<path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
					</svg>
					Add Product
				</button>
				}
			/>

			<SearchBar
				currentSearch={currentSearch}
				placeholder="Search products..."
				basePath="/admin/products"
				filterOptions={[
					{ value: "", label: "All Categories" },
					{ value: "Antibiotic", label: "Antibiotic" },
					{ value: "Analgesic", label: "Analgesic" },
					{ value: "Antacid", label: "Antacid" },
					{ value: "Antihistamine", label: "Antihistamine" },
					{ value: "Vitamin", label: "Vitamin" },
					{ value: "Diabetic Care", label: "Diabetic Care" },
					{ value: "Cardiac Care", label: "Cardiac Care" },
					{ value: "Dermatology", label: "Dermatology" },
				]}
				currentFilter={currentCategory}
				filterLabel="Categories"
				filterParamName="category"
			/>

			{loading ? (
				<div className="flex items-center justify-center py-12">
					<p className="text-muted">Loading products...</p>
				</div>
			) : products.length === 0 ? (
				<div className="card p-12 text-center">
					<p className="text-muted">No products found. Create your first product to get started.</p>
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
				{/* Phones: one card per product, so Edit and Delete are always visible. */}
				<MobileList label="Product list">
					{products.map((p) => (
						<MobileCard
							key={p.id}
							title={p.name}
							subtitle={[p.brand, p.pack_size].filter(Boolean).join(" · ")}
							badge={<span className={stockPill(p.stock)}>{p.stock} in stock</span>}
							actions={
								<>
									<button type="button" onClick={() => openEditModal(p)} className={`${cardAction} flex-1`}>
										Edit
										<span className="sr-only"> {p.name}</span>
									</button>
									<button type="button" onClick={() => handleDelete(p.id)} className={cardActionDanger}>
										Delete
										<span className="sr-only"> {p.name}</span>
									</button>
								</>
							}
						>
							<CardDetail label="MRP">₹{p.mrp.toFixed(2)}</CardDetail>
							<CardDetail label="Wholesale">
								<span className="text-primary">₹{p.wholesale_price.toFixed(2)}</span>
							</CardDetail>
							{p.batch_no && <CardDetail label="Batch No.">{p.batch_no}</CardDetail>}
							{monthLabel(p.expiry_date) && <CardDetail label="Expiry">{monthLabel(p.expiry_date)}</CardDetail>}
						</MobileCard>
					))}
				</MobileList>
				{/* Tablets and laptops: the table. */}
				<div className="card hidden overflow-hidden p-0 md:block">
					<div className="overflow-x-auto">
						<table className="w-full table-auto" role="table" aria-label="Product list">
							<thead className="bg-surface-2">
								<tr className="text-left text-sm font-semibold text-darktext">
									<th scope="col" className="px-6 py-4">Name</th>
									<th scope="col" className="px-6 py-4">Brand</th>
									<th scope="col" className="px-6 py-4">MRP</th>
									<th scope="col" className="px-6 py-4">Wholesale</th>
									<th scope="col" className="px-6 py-4">Stock</th>
									<th scope="col" className="px-6 py-4 text-right">Actions</th>
					</tr>
				</thead>
				<tbody>
								{products.map((p) => (
									<tr key={p.id} className="border-b border-border-light transition-colors hover:bg-surface-2/50">
										<td className="px-6 py-4 font-medium text-darktext">{p.name}</td>
										<td className="px-6 py-4 text-muted">{p.brand}</td>
										<td className="px-6 py-4">₹{p.mrp.toFixed(2)}</td>
										<td className="px-6 py-4 font-semibold text-primary">₹{p.wholesale_price.toFixed(2)}</td>
										<td className="px-6 py-4">
											<span className={stockPill(p.stock)}>
												{p.stock}
											</span>
										</td>
										<td className="px-6 py-4">
											<div className="flex items-center justify-end gap-2">
												<button
													onClick={() => openEditModal(p)}
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-surface-2"
													aria-label={`Edit ${p.name}`}
												>
													<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
														<path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
													</svg>
												</button>
												<button
													onClick={() => handleDelete(p.id)}
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
													aria-label={`Delete ${p.name}`}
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
								basePath="/admin/products"
								params={{
									search: currentSearch || undefined,
									category: currentCategory || undefined,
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
					<div className="card max-h-[90vh] w-full max-w-2xl flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
						{/* Fixed Header */}
						<div className="shrink-0 mb-6 flex items-center justify-between p-6 sm:p-8 pb-0">
							<h2 className="text-2xl font-bold text-darktext">
								{editingProduct ? "Edit Product" : "Create Product"}
							</h2>
							<button
								onClick={() => setShowModal(false)}
								className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-2"
							>
								<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
									<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
								</svg>
							</button>
						</div>

						{/* Scrollable Content */}
						<div className="flex-1 overflow-y-auto px-6 sm:px-8">
							<form onSubmit={handleSubmit} className="space-y-5 pb-4">
							<div className="grid gap-5 sm:grid-cols-2">
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-darktext">
										Product Name <span className="text-red-500">*</span>
									</label>
									<input
										type="text"
										value={formData.name}
										onChange={(e) => setFormData({ ...formData, name: e.target.value })}
										className={`w-full rounded-lg border-2 bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring ${nameTaken ? "border-red-400" : "border-border-light"}`}
										aria-invalid={!!nameTaken}
										aria-describedby={nameTaken ? "product-name-taken" : undefined}
										required
									/>
									{nameTaken && (
										<p id="product-name-taken" role="alert" className="text-sm text-red-600">
											&ldquo;{nameTaken}&rdquo; is already in your products. Edit that product instead of adding it again.
										</p>
									)}
								</div>
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-darktext">
										Brand <span className="text-red-500">*</span>
									</label>
									<input
										type="text"
										value={formData.brand}
										onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
										className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
										required
									/>
								</div>
							</div>

							<div className="grid gap-5 sm:grid-cols-2">
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-darktext">
										Manufacturer <span className="text-red-500">*</span>
									</label>
									<input
										type="text"
										value={formData.manufacturer}
										onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
										className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
										required
									/>
								</div>
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-darktext">Pack Size</label>
									<input
										type="text"
										value={formData.pack_size}
										onChange={(e) => setFormData({ ...formData, pack_size: e.target.value })}
										className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
									/>
								</div>
							</div>

							<div className="grid gap-5 sm:grid-cols-2">
								<div className="space-y-2">
									<label htmlFor="mfg-month" className="block text-sm font-semibold text-darktext">
										Manufacturing Date <span className="font-normal text-muted">(MM/YYYY)</span>
									</label>
									<MonthYearInput
										id="mfg-month"
										label="Manufacturing date"
										value={formData.manufacturing_date}
										onChange={(manufacturing_date) => setFormData((f) => ({ ...f, manufacturing_date }))}
										years={{ from: -10, to: 0 }}
									/>
								</div>
								<div className="space-y-2">
									<label htmlFor="exp-month" className="block text-sm font-semibold text-darktext">
										Expiry Date <span className="font-normal text-muted">(MM/YYYY)</span>
									</label>
									<MonthYearInput
										id="exp-month"
										label="Expiry date"
										value={formData.expiry_date}
										onChange={(expiry_date) => setFormData((f) => ({ ...f, expiry_date }))}
										years={{ from: -5, to: 10 }}
										invalid={expiryBeforeMfg}
									/>
									{expiryBeforeMfg && (
										<p role="alert" className="text-sm text-red-600">
											Expiry can&rsquo;t be before the manufacturing month.
										</p>
									)}
								</div>
							</div>

							<div className="grid gap-5 sm:grid-cols-3">
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-darktext">
										MRP (₹) <span className="text-red-500">*</span>
									</label>
									<input
										type="number"
										step="0.01"
										value={formData.mrp}
										onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
										className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
										required
									/>
								</div>
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-darktext">
										Wholesale Price (₹) <span className="text-red-500">*</span>
									</label>
									<input
										type="number"
										step="0.01"
										value={formData.wholesale_price}
										onChange={(e) => setFormData({ ...formData, wholesale_price: e.target.value })}
										className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
										required
									/>
								</div>
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-darktext">
										Stock <span className="text-red-500">*</span>
									</label>
									<input
										type="number"
										value={formData.stock}
										onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
										className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
										required
									/>
								</div>
							</div>

							<div className="grid gap-5 sm:grid-cols-2">
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-darktext">Lic. No.</label>
									<input
										type="text"
										value={formData.licence_no}
										onChange={(e) => setFormData({ ...formData, licence_no: e.target.value })}
										className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
									/>
								</div>
								<div className="space-y-2">
									<label className="block text-sm font-semibold text-darktext">Batch No.</label>
									<input
										type="text"
										value={formData.batch_no}
										onChange={(e) => setFormData({ ...formData, batch_no: e.target.value })}
										className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
									/>
								</div>
							</div>

							<div className="space-y-2">
								<label className="block text-sm font-semibold text-darktext">Description (Composition)</label>
								<textarea
									value={formData.description}
									onChange={(e) => setFormData({ ...formData, description: e.target.value })}
									rows={3}
									className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring resize-none"
								/>
							</div>

							<div className="space-y-2">
								<label className="block text-sm font-semibold text-darktext">
									Product Images
								</label>
								<div className="space-y-3">
									{/* File Upload */}
									<div className="flex items-center gap-3">
										<label className="flex-1 cursor-pointer">
											<input
												type="file"
												accept="image/*"
												multiple
												onChange={handleImageUpload}
												disabled={uploading}
												className="hidden"
											/>
											<div className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border-light bg-surface-2 px-4 py-3 text-sm text-muted transition-colors hover:border-primary hover:bg-surface">
												<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
													<path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
												</svg>
												{uploading ? "Uploading..." : "Upload Images"}
											</div>
										</label>
									</div>

									{/* Uploaded Images Preview */}
									{uploadedImages.length > 0 && (
										<div className="grid grid-cols-3 gap-3">
											{uploadedImages.map((url, index) => (
												<div key={index} className="relative group">
													{/* eslint-disable-next-line @next/next/no-img-element -- local preview of a just-picked image (data: URL); next/image can't optimise it */}
													<img
														src={url}
														alt={`Upload ${index + 1}`}
														className="h-24 w-full rounded-lg border-2 border-border-light object-cover"
													/>
													<button
														type="button"
														onClick={() => removeImage(index)}
														className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100"
														aria-label="Remove image"
													>
														<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
															<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
														</svg>
													</button>
												</div>
											))}
										</div>
									)}

									{/* Manual URL Input (Optional) */}
									<div className="space-y-2">
										<label className="block text-xs text-muted">
											Or enter image URLs manually (comma-separated)
										</label>
										<input
											type="text"
											value={formData.images}
											onChange={(e) => setFormData({ ...formData, images: e.target.value })}
											placeholder="/image1.png, /image2.png"
											className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-2 text-sm text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
										/>
									</div>
								</div>
							</div>

							<div className="space-y-2">
								<p className="block text-sm font-semibold text-darktext">Categories</p>
								<CategoryPicker value={formData.categories} onChange={(categories) => setFormData({ ...formData, categories })} />
							</div>

							<div className="space-y-2">
								<label className="block text-sm font-semibold text-darktext">Min Order Quantity</label>
								<input
									type="number"
									value={formData.min_order_qty}
									onChange={(e) => setFormData({ ...formData, min_order_qty: e.target.value })}
									className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
								/>
							</div>

							<div className="flex gap-3 pt-4">
								<button type="submit" className="btn btn-primary flex-1 disabled:cursor-not-allowed disabled:opacity-60" disabled={saving || uploading || !!nameTaken || expiryBeforeMfg}>
									{saving ? "Saving…" : editingProduct ? "Update Product" : "Create Product"}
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
				</div>
			)}
		</div>
	);
}

export default function AdminProductsPage() {
	return (
		<Suspense fallback={
			<div className="max-w-wrap container-px py-12">
				<div className="card p-12 text-center">
					<p className="text-muted">Loading products...</p>
				</div>
			</div>
		}>
			<AdminProductsContent />
		</Suspense>
	);
}
