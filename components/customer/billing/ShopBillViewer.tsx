"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { T } from "@/components/i18n/T";
import { formatINR } from "@/lib/billing";
import { tr, useLang } from "@/lib/i18n-client";
import { formatBillDate, type ShopBill } from "@/lib/shopBilling";
import { SHOP_BILL_CSS, shopBillPages } from "@/lib/shopBillDocument";
import { Icon } from "../icons";
import { useShopBillActions } from "./useShopBills";

/** The A4 pages of a bill (customer copy + shop copy), scaled to fit the width available. */
export function ShopBillPages({ bill }: { bill: ShopBill }) {
	const box = useRef<HTMLDivElement>(null);
	const [width, setWidth] = useState(0);
	const pages = useMemo(() => shopBillPages(bill), [bill]);

	useEffect(() => {
		const el = box.current;
		if (!el) return;
		const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	const pageW = 793.7; // 210mm in CSS pixels
	const pageH = 1122.5; // 297mm
	const gap = 16;
	const scale = width ? Math.min(1, width / pageW) : 0;

	return (
		<div ref={box} className="w-full">
			<style dangerouslySetInnerHTML={{ __html: SHOP_BILL_CSS }} />
			<div style={{ height: scale ? pages.length * (pageH * scale + gap) - gap : 0, opacity: scale ? 1 : 0 }}>
				<div className="sbdoc" style={{ width: pageW, transform: `scale(${scale})`, transformOrigin: "top left", background: "transparent" }}>
					{pages.map((html, i) => (
						<div
							key={i}
							className="overflow-hidden rounded-sm shadow-[0_1px_4px_rgba(15,23,42,0.12)] ring-1 ring-slate-200"
							style={{ marginBottom: i < pages.length - 1 ? gap / (scale || 1) : 0 }}
							dangerouslySetInnerHTML={{ __html: html }}
						/>
					))}
				</div>
			</div>
		</div>
	);
}

/** A saved bill in a pop-up: both copies, plus Edit, Download PDF, Print, WhatsApp and Delete. */
export default function ShopBillViewer({
	bill,
	title,
	onClose,
	onEdit,
	onDelete,
	notify,
}: {
	bill: ShopBill;
	title?: "generated" | "view";
	onClose: () => void;
	onEdit: (bill: ShopBill) => void;
	onDelete: (bill: ShopBill) => void;
	notify: (msg: string) => void;
}) {
	const lang = useLang();
	const actions = useShopBillActions(bill, notify);

	// Esc closes; the page behind doesn't scroll while the bill is open.
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", onKey);
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			window.removeEventListener("keydown", onKey);
			document.body.style.overflow = prev;
		};
	}, [onClose]);

	const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60";

	return (
		<div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/50 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
			<div
				role="dialog"
				aria-modal="true"
				aria-labelledby="shop-bill-title"
				className="flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-h-[92dvh] sm:rounded-3xl"
				onClick={(e) => e.stopPropagation()}
			>
				<div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
					<div className="min-w-0">
						<p className="text-xs font-semibold uppercase tracking-wide text-[#0A7BBF]">
							{title === "generated" ? <T en="Bill saved on this device" hi="बिल इस डिवाइस पर सेव हो गया" /> : <T en="Bill preview" hi="बिल देखें" />}
						</p>
						<h2 id="shop-bill-title" className="truncate font-bold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>
							{bill.invoiceNumber} · {bill.customer.name}
						</h2>
						<p className="text-sm text-slate-500">
							{formatBillDate(bill.createdAt)} · <span className="font-semibold text-slate-800">{formatINR(bill.grandTotal)}</span>
						</p>
					</div>
					<button type="button" onClick={onClose} aria-label={tr(lang, "Close", "बंद करें")} className="-mr-1 rounded-xl p-2 text-slate-500 hover:bg-slate-100">
						<Icon name="x" className="h-5 w-5" />
					</button>
				</div>

				<div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-100 p-3 sm:p-5">
					<ShopBillPages bill={bill} />
				</div>

				<div className="shrink-0 border-t border-slate-100 bg-white px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
					<div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
						<button type="button" onClick={() => actions.share(bill)} disabled={actions.busy === "share"} className={`${btn} col-span-2 bg-emerald-600 text-white hover:bg-emerald-700 sm:order-last`}>
							<WhatsAppIcon /> {actions.busy === "share" ? <T en="Preparing…" hi="तैयार हो रहा है…" /> : <T en="Share via WhatsApp" hi="WhatsApp पर भेजें" />}
						</button>
						<button type="button" onClick={() => actions.download(bill)} disabled={actions.busy === "download"} className={`${btn} bg-[#0A7BBF] text-white hover:bg-[#0868A3]`}>
							<Icon name="download" className="h-4 w-4" /> {actions.busy === "download" ? <T en="Preparing…" hi="तैयार हो रहा है…" /> : <T en="Download PDF" hi="PDF डाउनलोड" />}
						</button>
						<button type="button" onClick={() => actions.print(bill)} className={`${btn} bg-slate-100 text-slate-800 hover:bg-slate-200`}>
							<PrintIcon /> <T en="Print" hi="प्रिंट" />
						</button>
						<button type="button" onClick={() => onEdit(bill)} className={`${btn} bg-slate-100 text-slate-800 hover:bg-slate-200`}>
							<Icon name="edit" className="h-4 w-4" /> <T en="Edit bill" hi="बिल बदलें" />
						</button>
						<button type="button" onClick={() => onDelete(bill)} className={`${btn} bg-red-50 text-red-700 hover:bg-red-100`}>
							<Icon name="trash" className="h-4 w-4" /> <T en="Delete" hi="हटाएँ" />
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
	return (
		<svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
			<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
		</svg>
	);
}

export function PrintIcon({ className = "h-4 w-4" }: { className?: string }) {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
			<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7v-7Z" />
		</svg>
	);
}
