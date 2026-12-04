"use client";

import { useState, useEffect, Suspense, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import BillPreview from "@/components/BillPreview";
import Pagination from "@/components/Pagination";
import PageHeader from "@/components/admin/PageHeader";
import SearchBar from "@/components/admin/SearchBar";
import PaginationInfo from "@/components/admin/PaginationInfo";
import PageSizeSelector from "@/components/admin/PageSizeSelector";
import { useToast } from "@/components/microcopy/Toast";
import { useInvoicePdf } from "@/components/bills/useInvoicePdf";

interface BillItem {
	productId: string;
	productName: string;
	hsnCode: string;
	qty: number;
	rate: number;
	amount: number;
}

interface Bill {
	id: string;
	billNumber: string;
	billDate: string;
	customerName: string;
	customerAddress: string;
	customerPhone: string;
	customerGST?: string;
	items: BillItem[];
	subtotal: number;
	gstRate: number;
	gstAmount: number;
	total: number;
	createdAt: string;
}

function BillsListContent() {
	const searchParams = useSearchParams();
	const [bills, setBills] = useState<Bill[]>([]);
	const [loading, setLoading] = useState(true);
	const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
	const { notify } = useToast();
	const invoicePdf = useInvoicePdf(selectedBill, notify);
	const [pagination, setPagination] = useState({
		page: 1,
		pageSize: 20,
		totalPages: 1,
		totalCount: 0,
	});

	const currentPage = Number(searchParams.get("page")) || 1;
	const currentPageSize = Number(searchParams.get("pageSize")) || 20;
	const currentSearch = searchParams.get("search") || "";


	const fetchBills = useCallback(async () => {
		try {
			setLoading(true);
			const params = new URLSearchParams({
				page: currentPage.toString(),
				pageSize: currentPageSize.toString(),
			});
			if (currentSearch) params.append("search", currentSearch);

			const res = await fetch(`/api/admin/bills?${params.toString()}`);
			if (res.ok) {
				const data = await res.json();
				setBills(data.items || []);
				setPagination({
					page: data.page || 1,
					pageSize: data.pageSize || 20,
					totalPages: data.totalPages || 1,
					totalCount: data.totalCount || 0,
				});
			}
		} catch (error) {
			console.error("Failed to fetch bills:", error);
		} finally {
			setLoading(false);
		}
	}, [currentPage, currentPageSize, currentSearch]);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- fetches data for the current URL; the loader shows a spinner, then fills the list
		fetchBills();
	}, [fetchBills]);

	// Search handled by SearchBar component

	const handlePrint = (bill: Bill) => {
		setSelectedBill(bill);
		setTimeout(() => {
			window.print();
		}, 100);
	};

	// Sends the invoice PDF (same as the printed A4 bill), not a text summary.
	const handleWhatsApp = (bill: Bill) => invoicePdf.share(bill);

	const handleDelete = async (bill: Bill) => {
		if (!confirm(`Are you sure you want to delete bill ${bill.billNumber}? This action cannot be undone.`)) {
			return;
		}

		try {
			const res = await fetch(`/api/admin/bills/${bill.id}`, {
				method: "DELETE",
			});

			if (res.ok) {
				// Refresh the bills list
				fetchBills();
			} else {
				const error = await res.json();
				alert(error.error || "Failed to delete bill");
			}
		} catch (error) {
			console.error("Failed to delete bill:", error);
			alert("Error deleting bill");
		}
	};

	if (selectedBill) {
		return (
			<div className="max-w-wrap container-px py-12">
				<div className="mb-4 flex flex-wrap gap-3">
					<button
						onClick={() => setSelectedBill(null)}
						className="btn btn-outline"
					>
						← Back to List
					</button>
					<button
						onClick={() => handlePrint(selectedBill)}
						className="btn btn-primary"
					>
						🖨️ Print / Save as PDF
					</button>
					<button
						onClick={() => handleWhatsApp(selectedBill)}
						disabled={invoicePdf.busy !== null}
						className="btn btn-primary"
					>
						{invoicePdf.busy === "share" ? "Preparing PDF…" : "📱 Send PDF on WhatsApp"}
					</button>
					<button
						onClick={() => invoicePdf.download(selectedBill)}
						disabled={invoicePdf.busy !== null}
						className="btn btn-outline"
					>
						{invoicePdf.busy === "download" ? "Preparing PDF…" : "⬇️ Download PDF"}
					</button>
				</div>
				<BillPreview billData={selectedBill} />
			</div>
		);
	}

	return (
		<div className="max-w-wrap container-px py-12">
			<PageHeader
				title="All Bills"
				subtitle="View and manage all generated invoices"
				action={
				<Link href="/admin/bills" className="btn btn-primary">
					+ Generate New Bill
				</Link>
				}
			/>

			<SearchBar
				currentSearch={currentSearch}
					placeholder="Search by bill number, customer name, or phone..."
				basePath="/admin/bills/list"
				/>

			{loading ? (
				<div className="card p-12 text-center">
					<p className="text-[--color-muted]">Loading bills...</p>
				</div>
			) : bills.length === 0 ? (
				<div className="card p-12 text-center">
					<p className="text-[--color-muted]">No bills found. Generate your first bill to get started.</p>
					<Link href="/admin/bills" className="btn btn-primary mt-4">
						Generate Bill
					</Link>
				</div>
			) : (
				<>
					<div className="mb-4 flex items-center justify-between">
						<PaginationInfo
							page={pagination.page}
							pageSize={pagination.pageSize}
							totalCount={pagination.totalCount}
							itemLabel="bills"
						/>
						<PageSizeSelector currentPageSize={currentPageSize} />
					</div>
				<div className="card overflow-hidden p-0">
					<div className="overflow-x-auto">
						<table className="w-full table-auto" role="table" aria-label="Bills list">
								<thead className="bg-[--surface-2]">
									<tr className="text-left text-sm font-semibold text-[--color-darktext]">
									<th scope="col" className="px-6 py-4">Bill Number</th>
									<th scope="col" className="px-6 py-4">Date</th>
									<th scope="col" className="px-6 py-4">Customer</th>
									<th scope="col" className="px-6 py-4">Phone</th>
									<th scope="col" className="px-6 py-4">Items</th>
									<th scope="col" className="px-6 py-4 text-right">Total</th>
									<th scope="col" className="px-6 py-4 text-right">Actions</th>
								</tr>
							</thead>
							<tbody>
									{bills.map((bill) => (
									<tr key={bill.id} className="border-b border-black transition-colors hover:bg-gray-50">
										<td className="px-6 py-4 font-medium text-black">{bill.billNumber}</td>
										<td className="px-6 py-4 text-black">
											{new Date(bill.billDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
										</td>
										<td className="px-6 py-4 text-black">{bill.customerName}</td>
										<td className="px-6 py-4 text-black">{bill.customerPhone}</td>
										<td className="px-6 py-4 text-black">{bill.items.length} items</td>
										<td className="px-6 py-4 text-right font-semibold text-black">₹{bill.total.toFixed(2)}</td>
										<td className="px-6 py-4">
											<div className="flex items-center justify-end gap-2">
												<button
													onClick={() => setSelectedBill(bill)}
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-[--color-primary] transition-colors hover:bg-gray-100 border border-black"
													aria-label={`View ${bill.billNumber}`}
												>
													View
												</button>
												<button
													onClick={() => handlePrint(bill)}
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-black transition-colors hover:bg-gray-100 border border-black"
													aria-label={`Print ${bill.billNumber}`}
												>
													🖨️
												</button>
												<button
													onClick={() => handleWhatsApp(bill)}
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-green-600 transition-colors hover:bg-green-50 border border-black"
													aria-label={`WhatsApp ${bill.billNumber}`}
												>
													📱
												</button>
												<button
													onClick={() => handleDelete(bill)}
													className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 border border-black"
													aria-label={`Delete ${bill.billNumber}`}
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
								basePath="/admin/bills/list"
								params={{
									search: currentSearch || undefined,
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

export default function BillsListPage() {
	return (
		<Suspense fallback={
			<div className="max-w-wrap container-px py-12">
				<div className="card p-12 text-center">
					<p className="text-[--color-muted]">Loading bills...</p>
				</div>
			</div>
		}>
			<BillsListContent />
		</Suspense>
	);
}

