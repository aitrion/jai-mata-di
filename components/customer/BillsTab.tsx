"use client";

import { useEffect, useMemo, useState } from "react";
import BillPreview from "@/components/BillPreview";
import { T } from "@/components/i18n/T";
import { useToast } from "@/components/microcopy/Toast";
import { useInvoicePdf } from "@/components/bills/useInvoicePdf";
import { formatINR } from "@/lib/billing";
import { useLang, tr } from "@/lib/i18n-client";
import { formatDay } from "@/lib/khata";
import type { Bill } from "@/lib/db/bills";
import { Icon } from "./icons";

/** All bills Jai Mata Di made for this shop: search, view, and download each as a PDF. */
export default function BillsTab({ bills, openId, onOpenChange }: { bills: Bill[]; openId: string | null; onOpenChange: (id: string | null) => void }) {
	const lang = useLang();
	const { notify } = useToast();
	const [query, setQuery] = useState("");
	const open = bills.find((b) => b.id === openId) ?? null;
	const pdf = useInvoicePdf(open, notify);

	const shown = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) return bills;
		return bills.filter((b) => b.billNumber.toLowerCase().includes(q) || b.items.some((i) => i.productName.toLowerCase().includes(q)));
	}, [bills, query]);

	// Close the bill with Esc, and keep the page behind it from scrolling.
	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(null);
		window.addEventListener("keydown", onKey);
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			window.removeEventListener("keydown", onKey);
			document.body.style.overflow = prev;
		};
	}, [open, onOpenChange]);

	if (bills.length === 0) {
		return (
			<div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-slate-200 bg-white/60 px-6 py-14 text-center">
				<span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
					<Icon name="bill" />
				</span>
				<p className="mt-3 font-semibold text-slate-800">
					<T en="No bills yet" hi="अभी कोई बिल नहीं" />
				</p>
				<p className="mt-1 max-w-sm text-sm text-slate-500">
					<T
						en="Bills Jai Mata Di makes for your shop will show up here, ready to view and download."
						hi="जय माता दी आपकी दुकान के लिए जो बिल बनाएंगे, वे यहाँ दिखेंगे। आप इन्हें देख और डाउनलोड कर सकते हैं।"
					/>
				</p>
			</div>
		);
	}

	const total = shown.reduce((s, b) => s + b.total, 0);

	return (
		<div className="space-y-4">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="relative sm:w-80">
					<Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
					<input
						type="search"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder={tr(lang, "Search bill no. or medicine", "बिल नंबर या दवा खोजें")}
						aria-label={tr(lang, "Search bills", "बिल खोजें")}
						className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-base text-slate-900 shadow-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 sm:text-sm"
					/>
				</div>
				<p className="text-sm text-slate-500">
					<T en={`${shown.length} bill${shown.length === 1 ? "" : "s"}`} hi={`${shown.length} बिल`} /> · <span className="font-semibold text-slate-800 tabular-nums">{formatINR(total)}</span>
				</p>
			</div>

			{shown.length === 0 ? (
				<p className="rounded-2xl bg-white px-5 py-8 text-center text-sm text-slate-500 ring-1 ring-slate-200">
					<T en={`No bill matches “${query}”.`} hi={`“${query}” से कोई बिल नहीं मिला।`} />
				</p>
			) : (
				<ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
					{shown.map((b) => (
						<li key={b.id} className="flex flex-col rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 transition hover:shadow-md sm:p-5" data-testid="bill-card">
							<div className="flex items-start gap-3">
								<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
									<Icon name="bill" />
								</span>
								<div className="min-w-0 flex-1">
									<p className="truncate font-mono text-sm font-semibold text-slate-900">{b.billNumber}</p>
									<p className="mt-0.5 text-xs text-slate-500">
										{formatDay(b.billDate || b.createdAt)} · <T en={`${b.items.length} item${b.items.length === 1 ? "" : "s"}`} hi={`${b.items.length} आइटम`} />
									</p>
								</div>
								<p className="text-lg font-bold tabular-nums text-slate-900">{formatINR(b.total)}</p>
							</div>
							<p className="mt-3 line-clamp-1 text-xs text-slate-500">{b.items.map((i) => i.productName).join(", ")}</p>
							<div className="mt-4 grid grid-cols-2 gap-2">
								<button
									type="button"
									onClick={() => onOpenChange(b.id)}
									className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800"
									aria-label={tr(lang, `View bill ${b.billNumber}`, `बिल ${b.billNumber} देखें`)}
								>
									<Icon name="eye" className="h-4 w-4" /> <T en="View" hi="देखें" />
								</button>
								<button
									type="button"
									onClick={() => pdf.download(b)}
									disabled={pdf.busy !== null}
									className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-slate-100 text-sm font-semibold text-slate-800 transition hover:bg-slate-200 disabled:opacity-60"
									aria-label={tr(lang, `Download bill ${b.billNumber} as PDF`, `बिल ${b.billNumber} की PDF डाउनलोड करें`)}
								>
									<Icon name="download" className="h-4 w-4" /> PDF
								</button>
							</div>
						</li>
					))}
				</ul>
			)}

			{open && (
				<div className="fixed inset-0 z-[60] flex flex-col bg-slate-900/60 backdrop-blur-sm sm:p-6" onClick={() => onOpenChange(null)} role="dialog" aria-modal="true" aria-label={tr(lang, `Bill ${open.billNumber}`, `बिल ${open.billNumber}`)}>
					<div className="mx-auto flex w-full max-w-4xl flex-1 flex-col overflow-hidden bg-slate-50 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
						<div className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-3">
							<button type="button" onClick={() => onOpenChange(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800" aria-label={tr(lang, "Close", "बंद करें")}>
								<Icon name="x" />
							</button>
							<p className="min-w-0 flex-1 truncate font-mono text-sm font-semibold text-slate-900">{open.billNumber}</p>
							<button
								type="button"
								onClick={() => pdf.download(open)}
								disabled={pdf.busy !== null}
								className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#0A7BBF] px-4 text-sm font-semibold text-white transition hover:bg-[#0868A3] disabled:opacity-60"
							>
								<Icon name="download" className="h-4 w-4" />
								{pdf.busy === "download" ? <T en="Preparing…" hi="तैयार हो रही है…" /> : <T en="Download PDF" hi="PDF डाउनलोड करें" />}
							</button>
						</div>
						<div className="flex-1 overflow-y-auto p-2 sm:p-5">
							<BillPreview billData={open} />
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
