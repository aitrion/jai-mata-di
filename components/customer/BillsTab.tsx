"use client";

import { useState } from "react";
import BillPreview from "@/components/BillPreview";
import { useToast } from "@/components/microcopy/Toast";
import { useInvoicePdf } from "@/components/bills/useInvoicePdf";
import { formatINR } from "@/lib/billing";
import type { Bill } from "@/lib/db/bills";
import { formatDay } from "./khata";

/** All bills Jai Mata Di made for this shop. Tap one to see it and download the PDF. */
export default function BillsTab({ bills }: { bills: Bill[] }) {
	const { notify } = useToast();
	const [open, setOpen] = useState<Bill | null>(null);
	const pdf = useInvoicePdf(open, notify);

	if (bills.length === 0) {
		return (
			<p className="rounded-xl border-2 border-dashed border-slate-200 px-6 py-10 text-center text-sm text-slate-500">
				No bills yet. Bills Jai Mata Di makes for your shop will show up here.
			</p>
		);
	}

	return (
		<>
			<ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
				{bills.map((b) => (
					<li key={b.id}>
						<button type="button" onClick={() => setOpen(b)} className="flex w-full items-center gap-4 px-4 py-3.5 text-left transition hover:bg-slate-50">
							<div className="min-w-0 flex-1">
								<p className="font-mono text-sm font-semibold text-slate-900">{b.billNumber}</p>
								<p className="mt-0.5 text-xs text-slate-500">
									{formatDay(b.billDate || b.createdAt)} · {b.items.length} item{b.items.length === 1 ? "" : "s"}
								</p>
							</div>
							<p className="font-semibold tabular-nums text-slate-900">{formatINR(b.total)}</p>
							<span className="text-sm font-medium text-primary">View</span>
						</button>
					</li>
				))}
			</ul>

			{open && (
				<div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 p-3 sm:p-6" onClick={() => setOpen(null)} role="dialog" aria-modal="true" aria-label={`Bill ${open.billNumber}`}>
					<div className="mx-auto max-w-4xl" onClick={(e) => e.stopPropagation()}>
						<div className="mb-3 flex flex-wrap items-center justify-end gap-2">
							<button type="button" onClick={() => pdf.download(open)} disabled={pdf.busy !== null} className="btn btn-primary px-4 py-2 text-sm disabled:opacity-60">
								{pdf.busy === "download" ? "Preparing PDF…" : "Download PDF"}
							</button>
							<button type="button" onClick={() => setOpen(null)} className="btn bg-white px-4 py-2 text-sm text-slate-800">
								Close
							</button>
						</div>
						<BillPreview billData={open} />
					</div>
				</div>
			)}
		</>
	);
}
