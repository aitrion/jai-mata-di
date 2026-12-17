"use client";

import Image from "next/image";
import { amountInWords, expiryLabel, formatINR, gstBreakup, qtyLabel } from "@/lib/billing";
import { billSeller, type BusinessProfile } from "@/lib/business";

interface BillItem {
	productId: string;
	productName: string;
	hsnCode: string;
	mrp?: number | null;
	/** Older bills have none: shown as "—". */
	batchNo?: string | null;
	/** Expiry month "YYYY-MM", printed as "MM/YY" (older bills have none). */
	expiry?: string | null;
	qty: number;
	/** Free units, printed as "10+2" (older bills have none). */
	free?: number | null;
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

/**
 * The look of a printed computer bill: a classic serif typeface. These fonts come with every
 * computer and phone, so nothing extra is downloaded and the PDF capture always has them.
 */
const BILL_FONT = '"Times New Roman", Times, "Liberation Serif", "Noto Serif", Georgia, serif';

function formatDate(value: string) {
	const d = new Date(value);
	return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function BillPreview({ billData, variant = "screen" }: BillPreviewProps) {
	const pdf = variant === "pdf";
	const company = billSeller(billData.seller);
	const discount = Number(billData.discountAmount) > 0 ? Number(billData.discountAmount) : 0;
	const totalUnits = qtyLabel({
		qty: billData.items.reduce((s, i) => s + (Number(i.qty) || 0), 0),
		free: billData.items.reduce((s, i) => s + (Number(i.free) || 0), 0),
	});
	const itemCount = billData.items.length;

	return (
		// Layout responds to the invoice's own width (container queries), not the screen's,
		// so an A4-wide copy rendered on a phone looks exactly like the printed bill.
		// Sizes are kept small, like a computer bill, so 10+ medicines fit on one A4 page.
		<article
			id={pdf ? undefined : "bill-preview"}
			style={{ fontFamily: BILL_FONT }}
			className={`@container w-full overflow-hidden bg-white text-slate-900 ${
				pdf
					? ""
					: "mx-auto max-w-4xl rounded-2xl border border-slate-200 shadow-xl shadow-slate-900/5 print:max-w-none print:rounded-none print:border-0 print:shadow-none"
			}`}
		>
			<div className="h-1 bg-linear-to-r from-primary to-secondary" />

			<div className="p-4 @min-[640px]:p-6 print:p-4">
				{/* Seller + invoice meta */}
				<div className="flex flex-col gap-3 border-b border-slate-300 pb-3 @min-[640px]:flex-row @min-[640px]:items-start @min-[640px]:justify-between print:flex-row print:items-start print:justify-between">
					<div className="flex items-start gap-3">
						<Image src="/logo.png" alt="" width={48} height={48} priority={pdf} className="h-11 w-11 shrink-0 rounded-full ring-1 ring-slate-200 @min-[640px]:h-12 @min-[640px]:w-12" />
						<div className="min-w-0">
							<p className="text-lg font-bold leading-tight @min-[640px]:text-xl">{company.name}</p>
							{company.tagline && <p className="text-xs font-semibold text-primary">{company.tagline}</p>}
							<div className="mt-1 text-[11px] leading-snug text-slate-700">
								<p className="whitespace-pre-line">{[company.proprietor && `Prop. ${company.proprietor}`, company.address].filter(Boolean).join(" · ")}</p>
								<p>
									Phone {company.phone}
									{company.email && <> · {company.email}</>}
								</p>
								{company.gstin && <p>GSTIN: {company.gstin}</p>}
							</div>
						</div>
					</div>

					<div className="rounded-lg bg-slate-50 px-3 py-2 @min-[640px]:min-w-44 @min-[640px]:text-right print:min-w-44 print:bg-transparent print:p-0 print:text-right">
						<p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Tax Invoice</p>
						<p className="mt-1 text-sm font-bold">{billData.billNumber}</p>
						<p className="text-xs text-slate-700">Date: {formatDate(billData.billDate)}</p>
					</div>
				</div>

				{/* Buyer */}
				<section className="grid gap-3 border-b border-slate-300 py-3 @min-[640px]:grid-cols-2 print:grid-cols-2">
					<div className="text-xs leading-snug">
						<p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Bill to</p>
						<p className="mt-0.5 text-sm font-bold">{billData.customerName}</p>
						<p className="whitespace-pre-line text-slate-700">{billData.customerAddress}</p>
						<p className="text-slate-700">Phone {billData.customerPhone}</p>
						{billData.customerGST && <p className="text-slate-700">GSTIN: {billData.customerGST}</p>}
					</div>
					<div className="flex items-end @min-[640px]:justify-end print:justify-end">
						<div className="w-full rounded-lg border border-slate-300 px-3 py-2 @min-[640px]:w-auto @min-[640px]:min-w-44 @min-[640px]:text-right print:w-auto print:min-w-44 print:text-right">
							<p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Amount due</p>
							<p className="text-lg font-bold tabular-nums text-slate-900">{formatINR(billData.total)}</p>
							<p className="text-[11px] text-slate-600">
								{itemCount} item{itemCount === 1 ? "" : "s"} · {totalUnits} qty
							</p>
						</div>
					</div>
				</section>

				{/* Items: a full table on the printed bill, the PDF and wide screens; on a phone each
				    medicine is a short two-line entry, so nothing is hidden off the side. */}
				<section className="py-3">
					<table className="hidden w-full border-collapse text-xs @min-[640px]:table print:table">
						<thead>
							<tr className="border-y border-slate-400 bg-slate-50 text-left text-[10px] font-bold uppercase tracking-wide text-slate-700">
								<th className="w-8 py-1.5 pl-2 pr-1.5">#</th>
								<th className="py-1.5 pr-2">Item</th>
								<th className="py-1.5 pr-2">Batch No.</th>
								<th className="py-1.5 pr-2 text-center">Exp.</th>
								<th className="py-1.5 pr-2 text-center">Qty+Free</th>
								<th className="py-1.5 pr-2 text-right">MRP</th>
								<th className="py-1.5 pr-2 text-right">Rate</th>
								<th className="py-1.5 pr-2 text-right">Amount</th>
							</tr>
						</thead>
						<tbody>
							{billData.items.map((item, index) => (
								<tr key={`${item.productId}-${index}`} className="border-b border-slate-200 align-top">
									<td className="py-1.5 pl-2 pr-1.5 text-slate-600">{index + 1}</td>
									<td className="py-1.5 pr-2 font-semibold">{item.productName}</td>
									<td className="py-1.5 pr-2 text-slate-700">{item.batchNo?.trim() || "—"}</td>
									<td className="whitespace-nowrap py-1.5 pr-2 text-center tabular-nums text-slate-700">{expiryLabel(item.expiry) || "—"}</td>
									<td className="whitespace-nowrap py-1.5 pr-2 text-center tabular-nums">{qtyLabel({ qty: item.qty, free: item.free ?? undefined })}</td>
									<td className="py-1.5 pr-2 text-right tabular-nums text-slate-700">{Number(item.mrp) > 0 ? formatINR(Number(item.mrp)) : "—"}</td>
									<td className="py-1.5 pr-2 text-right tabular-nums">{formatINR(item.rate)}</td>
									<td className="py-1.5 pr-2 text-right font-semibold tabular-nums">{formatINR(item.amount)}</td>
								</tr>
							))}
						</tbody>
						<tfoot>
							<tr className="border-b border-slate-400 text-[11px] font-bold">
								<td colSpan={4} className="py-1.5 pl-2 pr-2">
									<div className="flex justify-between gap-2">
										<span>No. of items: {itemCount}</span>
										<span className="uppercase">Total Qty + Free</span>
									</div>
								</td>
								<td className="whitespace-nowrap py-1.5 pr-2 text-center tabular-nums">{totalUnits}</td>
								<td colSpan={2} />
								<td className="py-1.5 pr-2 text-right tabular-nums">{formatINR(billData.subtotal)}</td>
							</tr>
						</tfoot>
					</table>

					<div className="text-xs @min-[640px]:hidden print:hidden">
						<p className="flex justify-between border-y border-slate-400 bg-slate-50 px-2 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-700">
							<span>Item</span>
							<span>Amount</span>
						</p>
						<ol>
							{billData.items.map((item, index) => {
								const details = [
									item.batchNo?.trim() && `Batch ${item.batchNo.trim()}`,
									expiryLabel(item.expiry) && `Exp ${expiryLabel(item.expiry)}`,
									`Qty ${qtyLabel({ qty: item.qty, free: item.free ?? undefined })}`,
									Number(item.mrp) > 0 && `MRP ${formatINR(Number(item.mrp))}`,
									`Rate ${formatINR(item.rate)}`,
								].filter(Boolean);
								return (
									<li key={`${item.productId}-${index}`} className="flex gap-2 border-b border-slate-200 px-2 py-1.5">
										<span className="w-4 shrink-0 text-slate-500">{index + 1}</span>
										<div className="min-w-0 flex-1">
											<p className="flex items-baseline justify-between gap-2">
												<span className="font-semibold">{item.productName}</span>
												<span className="shrink-0 font-semibold tabular-nums">{formatINR(item.amount)}</span>
											</p>
											<p className="text-[11px] leading-snug text-slate-600">{details.join(" · ")}</p>
										</div>
									</li>
								);
							})}
						</ol>
						<p className="flex justify-between gap-2 border-b border-slate-400 px-2 py-1.5 text-[11px] font-bold">
							<span>
								No. of items: {itemCount} · Qty + Free: {totalUnits}
							</span>
							<span className="tabular-nums">{formatINR(billData.subtotal)}</span>
						</p>
					</div>
				</section>

				{/* Totals */}
				<section className="flex flex-col gap-3 @min-[640px]:flex-row @min-[640px]:items-start @min-[640px]:justify-between print:flex-row print:justify-between">
					<div className="rounded-lg bg-slate-50 px-3 py-2 text-xs @min-[640px]:max-w-[22rem] @min-[640px]:flex-1 print:max-w-[22rem] print:flex-1 print:bg-transparent print:p-0">
						<p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Amount in words</p>
						<p className="mt-0.5 font-semibold leading-snug">{amountInWords(billData.total)}</p>
					</div>
					<dl className="w-full space-y-1 text-xs @min-[640px]:w-64 @min-[640px]:shrink-0 print:w-64 print:shrink-0">
						<div className="flex justify-between">
							<dt className="text-slate-700">Subtotal</dt>
							<dd className="tabular-nums">{formatINR(billData.subtotal)}</dd>
						</div>
						{gstBreakup(billData.gstRate, billData.gstAmount, billData.customerGST, company.gstin).map((line) => (
							<div key={line.label} className="flex justify-between">
								<dt className="text-slate-700">{line.label}</dt>
								<dd className="tabular-nums">{formatINR(line.amount)}</dd>
							</div>
						))}
						{discount > 0 && (
							<>
								<div className="flex justify-between border-t border-slate-200 pt-1">
									<dt className="text-slate-700">Total</dt>
									<dd className="tabular-nums">{formatINR(billData.total + discount)}</dd>
								</div>
								<div className="flex justify-between text-emerald-700">
									<dt>Discount{billData.discountType === "percent" && billData.discountValue ? ` (${billData.discountValue}%)` : ""}</dt>
									<dd className="tabular-nums">−{formatINR(discount)}</dd>
								</div>
							</>
						)}
						<div className="flex items-baseline justify-between border-t-2 border-slate-900 pt-1.5">
							<dt className="text-sm font-bold">{discount > 0 ? "Amount payable" : "Total"}</dt>
							<dd className="text-base font-bold tabular-nums">{formatINR(billData.total)}</dd>
						</div>
					</dl>
				</section>

				{/* Footer */}
				<div className="mt-4 grid gap-4 border-t border-slate-300 pt-3 @min-[640px]:grid-cols-2 print:grid-cols-2">
					<div>
						<p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Terms &amp; conditions</p>
						<ul className="mt-1 list-inside list-disc text-[11px] leading-snug text-slate-700">
							<li>Goods once sold will not be taken back.</li>
							<li>Payment is due by the agreed date.</li>
							<li>Subject to Katihar jurisdiction.</li>
						</ul>
					</div>
					<div className="flex flex-col items-start @min-[640px]:items-end print:items-end">
						<p className="text-xs font-bold">For {company.name}</p>
						<div className="mt-8 w-44 border-t border-slate-500 pt-1 text-center text-[11px] text-slate-600">Authorised signatory</div>
					</div>
				</div>

				<p className="mt-4 text-center text-[10px] text-slate-500">Thank you for your business! · This is a computer-generated invoice.</p>
			</div>
		</article>
	);
}
