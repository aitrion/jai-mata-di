"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import { Product } from "@/lib/types";
import Pagination from "@/components/Pagination";
import PageHeader from "@/components/admin/PageHeader";
import PaginationInfo from "@/components/admin/PaginationInfo";
import PageSizeSelector from "@/components/admin/PageSizeSelector";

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
	const [stats, setStats] = useState({
		totalProducts: 0,
		lowStock: 0,
		outOfStock: 0,
		totalValue: 0,
	});

	const currentPage = Number(searchParams.get("page")) || 1;
	const currentPageSize = Number(searchParams.get("pageSize")) || 20;



	const fetchStats = useCallback(async () => {
		try {
			const res = await fetch("/api/admin/products?pageSize=10000");
			if (res.ok) {
				const data = await res.json();
				const allProducts = data.items || [];

				// Calculate stats from all products
				const totalProducts = allProducts.length;
				const lowStock = allProducts.filter((p: Product) => p.stock > 0 && p.stock <= 10).length;
				const outOfStock = allProducts.filter((p: Product) => p.stock === 0).length;
				const totalValue = allProducts.reduce((sum: number, p: Product) => sum + (p.stock * p.wholesale_price), 0);

				setStats({
					totalProducts,
					lowStock,
					outOfStock,
					totalValue,
				});
			}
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
			});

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
	}, [currentPage, currentPageSize, notify]);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- fetches data for the current URL; the loader shows a spinner, then fills the list
		fetchInventory();
	}, [fetchInventory]);

	return (
		<div className="max-w-wrap container-px py-12">
			<PageHeader
				title="Inventory"
				subtitle="View and manage your product inventory"
			/>

			{/* Stats Cards */}
			<div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
				<div className="card p-6">
					<div className="text-sm text-[--color-muted]">Total Products</div>
					<div className="mt-2 text-3xl font-bold text-[--color-darktext]">{stats.totalProducts}</div>
				</div>
				<div className="card p-6">
					<div className="text-sm text-[--color-muted]">Low Stock (≤10)</div>
					<div className="mt-2 text-3xl font-bold text-yellow-600">{stats.lowStock}</div>
				</div>
				<div className="card p-6">
					<div className="text-sm text-[--color-muted]">Out of Stock</div>
					<div className="mt-2 text-3xl font-bold text-red-600">{stats.outOfStock}</div>
				</div>
				<div className="card p-6">
					<div className="text-sm text-[--color-muted]">Total Inventory Value</div>
					<div className="mt-2 text-3xl font-bold text-[--color-primary]">₹{stats.totalValue.toFixed(2)}</div>
				</div>
			</div>

			{loading ? (
				<div className="flex items-center justify-center py-12">
					<p className="text-[--color-muted]">Loading inventory...</p>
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
							<thead className="bg-[--surface-2]">
								<tr className="text-left text-sm font-semibold text-[--color-darktext]">
									<th scope="col" className="px-6 py-4">Product</th>
									<th scope="col" className="px-6 py-4">Brand</th>
									<th scope="col" className="px-6 py-4">Wholesale Price</th>
									<th scope="col" className="px-6 py-4">Stock</th>
									<th scope="col" className="px-6 py-4">Value</th>
									<th scope="col" className="px-6 py-4">Status</th>
								</tr>
							</thead>
							<tbody>
								{products.map((p) => {
									const stockValue = p.stock * p.wholesale_price;
									const stockStatus = p.stock === 0 ? "out" : p.stock <= 10 ? "low" : "ok";
									return (
										<tr key={p.id} className="border-b border-[--color-border-light] transition-colors hover:bg-[--surface-2]/50">
											<td className="px-6 py-4 font-medium text-[--color-darktext]">{p.name}</td>
											<td className="px-6 py-4 text-[--color-muted]">{p.brand}</td>
											<td className="px-6 py-4">₹{p.wholesale_price.toFixed(2)}</td>
											<td className="px-6 py-4 font-semibold">{p.stock}</td>
											<td className="px-6 py-4 text-[--color-primary]">₹{stockValue.toFixed(2)}</td>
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
									pageSize: currentPageSize,
								}}
							/>
						</div>
					)}
				</>
			)}
		</div>
	);
}

export default function AdminInventoryPage() {
	return (
		<Suspense fallback={
			<div className="max-w-wrap container-px py-12">
				<div className="card p-12 text-center">
					<p className="text-[--color-muted]">Loading inventory...</p>
				</div>
			</div>
		}>
			<AdminInventoryContent />
		</Suspense>
	);
}

