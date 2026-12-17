"use client";

import Image from "next/image";
import { amountInWords, formatINR, gstBreakup } from "@/lib/billing";
import { billSeller, type BusinessProfile } from "@/lib/business";

interface BillItem {
	productId: string;
	productName: string;
	hsnCode: string;
	mrp?: number | null;
	qty: number;
	rate: number;
	amount: number;
}

interface BillData {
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
	discountType?: "amount" | "percent" | null;
	discountValue?: number | null;
	discountAmount?: number | null;
	total: number;
	/** The seller printed at the top: the bill's own saved copy (older bills have none). */
	seller?: Partial<BusinessProfile> | null;
}

interface BillPreviewProps {
	billData: BillData;
	/** "pdf" renders the clean A4 version used for the downloadable / WhatsApp PDF. */
	variant?: "screen" | "pdf";
}

function formatDate(value: string) {
	const d = new Date(value);
	return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function BillPreview({ billData, variant = "screen" }: BillPreviewProps) {
	const pdf = variant === "pdf";
	const company = billSeller(billData.seller);
	const discount = Number(billData.discountAmount) > 0 ? Number(billData.discountAmount) : 0;
	const totalQty = billData.items.reduce((s, i) => s + (Number(i.qty) || 0), 0);

	return (
		// Layout responds to the invoice's own width (container queries), not the screen's,
		// so an A4-wide copy rendered on a phone looks exactly like the printed bill.
		<article
			id={pdf ? undefined : "bill-preview"}
			className={`@container w-full overflow-hidden bg-white text-slate-900 ${
				pdf
					? ""
					: "mx-auto max-w-4xl rounded-2xl border border-slate-200 shadow-xl shadow-slate-900/5 print:max-w-none print:rounded-none print:border-0 print:shadow-none"
			}`}
		>
			<div className="h-1.5 bg-linear-to-r from-primary to-secondary" />

			<div className="p-5 @min-[640px]:p-8 print:p-6">
				{/* Seller + invoice meta */}
				<div className="flex flex-col gap-6 border-b border-slate-200 pb-6 @min-[640px]:flex-row @min-[640px]:items-start @min-[640px]:justify-between print:flex-row print:items-start print:justify-between">
					<div className="flex items-start gap-4">
						<Image src="/logo.png" alt="" width={64} height={64} priority={pdf} className="h-14 w-14 shrink-0 rounded-full ring-2 ring-slate-200 @min-[640px]:h-16 @min-[640px]:w-16" />
						<div className="min-w-0">
							<p className="text-xl font-bold leading-tight @min-[640px]:text-2xl">{company.name}</p>
							{company.tagline && <p className="text-sm font-medium text-primary">{company.tagline}</p>}
							<div className="mt-2 space-y-0.5 text-xs leading-relaxed text-slate-600 @min-[640px]:text-sm">
								<p className="whitespace-pre-line">{[company.proprietor && `Prop. ${company.proprietor}`, company.address].filter(Boolean).join(" · ")}</p>
								<p>
									Phone {company.phone}
									{company.email && <> · {company.email}</>}
								</p>
								{company.gstin && (
									<p>
										GSTIN <span className="font-mono">{company.gstin}</span>
									</p>
								)}
							</div>
						</div>
					</div>

					<div className="rounded-xl bg-slate-50 p-4 @min-[640px]:min-w-56 @min-[640px]:text-right print:min-w-56 print:bg-transparent print:p-0 print:text-right">
						<p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Tax Invoice</p>
						<p className="mt-2 font-mono text-base font-semibold @min-[640px]:text-lg">{billData.billNumber}</p>
						<p className="mt-0.5 text-sm text-slate-600">Date: {formatDate(billData.billDate)}</p>
					</div>
				</div>

				{/* Buyer */}
				<section className="grid gap-4 border-b border-slate-200 py-6 @min-[640px]:grid-cols-2 print:grid-cols-2">
					<div>
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Bill to</p>
						<p className="mt-1.5 text-base font-semibold">{billData.customerName}</p>
						<p className="mt-0.5 whitespace-pre-line text-sm text-slate-600">{billData.customerAddress}</p>
						<p className="mt-1 text-sm text-slate-600">Phone {billData.customerPhone}</p>
						{billData.customerGST && (
							<p className="text-sm text-slate-600">
								GSTIN <span className="font-mono">{billData.customerGST}</span>
							</p>
						)}
					</div>
					<div className="flex items-end @min-[640px]:justify-end print:justify-end">
						<div className="w-full rounded-xl border border-slate-200 p-4 @min-[640px]:w-auto @min-[640px]:min-w-56 @min-[640px]:text-right print:w-auto print:min-w-56 print:text-right">
							<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Amount due</p>
							<p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{formatINR(billData.total)}</p>
							<p className="mt-0.5 text-xs text-slate-500">
								{billData.items.length} item{billData.items.length === 1 ? "" : "s"} · {totalQty} qty
							</p>
						</div>
					</div>
				</section>

				{/* Items: scrolls sideways on narrow phones instead of squashing */}
				<section className="-mx-5 overflow-x-auto px-5 py-6 @min-[640px]:mx-0 @min-[640px]:px-0 print:mx-0 print:overflow-visible print:px-0">
					<table className="w-full min-w-152 border-collapse text-sm">
						<thead>
							<tr className="border-y border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
								<th className="w-10 py-2.5 pl-3 pr-2">#</th>
								<th className="py-2.5 pr-3">Item</th>
								<th className="py-2.5 pr-3">HSN</th>
								<th className="py-2.5 pr-3 text-center">Qty</th>
								<th className="py-2.5 pr-3 text-right">MRP</th>
								<th className="py-2.5 pr-3 text-right">Rate</th>
								<th className="py-2.5 pr-3 text-right">Amount</th>
							</tr>
						</thead>
						<tbody>
							{billData.items.map((item, index) => (
								<tr key={`${item.productId}-${index}`} className="border-b border-slate-100 align-top">
									<td className="py-3 pl-3 pr-2 text-slate-500">{index + 1}</td>
									<td className="py-3 pr-3 font-medium">{item.productName}</td>
									<td className="py-3 pr-3 font-mono text-xs text-slate-600">{item.hsnCode}</td>
									<td className="py-3 pr-3 text-center tabular-nums">{item.qty}</td>
									<td className="py-3 pr-3 text-right tabular-nums text-slate-600">{Number(item.mrp) > 0 ? formatINR(Number(item.mrp)) : "—"}</td>
									<td className="py-3 pr-3 text-right tabular-nums">{formatINR(item.rate)}</td>
									<td className="py-3 pr-3 text-right font-semibold tabular-nums">{formatINR(item.amount)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</section>

				{/* Totals */}
				<section className="flex flex-col gap-4 @min-[640px]:flex-row @min-[640px]:items-start @min-[640px]:justify-between print:flex-row print:justify-between">
					<div className="rounded-xl bg-slate-50 p-4 text-sm @min-[640px]:max-w-[24rem] @min-[640px]:flex-1 print:max-w-[24rem] print:flex-1 print:bg-transparent print:p-0">
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Amount in words</p>
						<p className="mt-1 font-medium leading-snug">{amountInWords(billData.total)}</p>
					</div>
					<dl className="w-full space-y-2 text-sm @min-[640px]:w-72 @min-[640px]:shrink-0 print:w-72 print:shrink-0">
						<div className="flex justify-between">
							<dt className="text-slate-600">Subtotal</dt>
							<dd className="tabular-nums">{formatINR(billData.subtotal)}</dd>
						</div>
						{gstBreakup(billData.gstRate, billData.gstAmount, billData.customerGST, company.gstin).map((line) => (
							<div key={line.label} className="flex justify-between">
								<dt className="text-slate-600">{line.label}</dt>
								<dd className="tabular-nums">{formatINR(line.amount)}</dd>
							</div>
						))}
						{discount > 0 && (
							<>
								<div className="flex justify-between border-t border-slate-200 pt-2">
									<dt className="text-slate-600">Total</dt>
									<dd className="tabular-nums">{formatINR(billData.total + discount)}</dd>
								</div>
								<div className="flex justify-between text-emerald-700">
									<dt>Discount{billData.discountType === "percent" && billData.discountValue ? ` (${billData.discountValue}%)` : ""}</dt>
									<dd className="tabular-nums">−{formatINR(discount)}</dd>
								</div>
							</>
						)}
						<div className="flex items-baseline justify-between border-t-2 border-slate-900 pt-2.5">
							<dt className="text-base font-bold">{discount > 0 ? "Amount payable" : "Total"}</dt>
							<dd className="text-lg font-bold tabular-nums">{formatINR(billData.total)}</dd>
						</div>
					</dl>
				</section>

				{/* Footer */}
				<div className="mt-8 grid gap-6 border-t border-slate-200 pt-6 @min-[640px]:grid-cols-2 print:grid-cols-2">
					<div>
						<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Terms &amp; conditions</p>
						<ul className="mt-2 list-inside list-disc space-y-0.5 text-xs text-slate-600">
							<li>Goods once sold will not be taken back.</li>
							<li>Payment is due by the agreed date.</li>
							<li>Subject to Katihar jurisdiction.</li>
						</ul>
					</div>
					<div className="flex flex-col items-start @min-[640px]:items-end print:items-end">
						<p className="text-sm font-semibold">For {company.name}</p>
						<div className="mt-12 w-48 border-t border-slate-400 pt-1.5 text-center text-xs text-slate-500">Authorised signatory</div>
					</div>
				</div>

				<p className="mt-8 text-center text-xs text-slate-400">Thank you for your business! · This is a computer-generated invoice.</p>
			</div>
		</article>
	);
}
