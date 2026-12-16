"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { T } from "@/components/i18n/T";
import { useToast } from "@/components/microcopy/Toast";
import { formatINR } from "@/lib/billing";
import { tr, useLang } from "@/lib/i18n-client";
import { billDay, calculateTodaySales, deleteShopBill, formatBillDate, type ShopBill, type ShopDetails } from "@/lib/shopBilling";
import type { Shop } from "@/lib/types";
import { Icon } from "../icons";
import ShopBillForm from "./ShopBillForm";
import ShopBillViewer, { PrintIcon, WhatsAppIcon } from "./ShopBillViewer";
import { useShopBillActions, useShopBills } from "./useShopBills";

export type BillingView = "overview" | "new" | "history";
type View = BillingView;

/**
 * "Make bills": the shop bills its own customers (Billing_System inside the dashboard).
 * Shop details come from the shop's profile; products are typed in; nothing touches stock or the
 * database. Bills are saved only in this browser.
 */
export default function ShopBillingTab({
	shop,
	email,
	view,
	onView,
	onGoAccount,
}: {
	shop: Shop;
	email: string;
	/** Which part is showing; kept by the dashboard so "Make a bill" anywhere can open the form. */
	view: View;
	onView: (v: View) => void;
	onGoAccount: () => void;
}) {
	const lang = useLang();
	const { notify } = useToast();
	const bills = useShopBills(shop.id);
	const [editing, setEditing] = useState<ShopBill | null>(null);
	const [open, setOpen] = useState<{ bill: ShopBill; generated: boolean } | null>(null);

	const details: ShopDetails = useMemo(
		() => ({ shopName: shop.name, shopAddress: shop.address ?? "", shopMobile: shop.phone ?? "", shopEmail: shop.email || email, gstNumber: shop.gst_number ?? "" }),
		[shop, email],
	);

	const go = (v: View) => {
		onView(v);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};
	const edit = (bill: ShopBill) => {
		setOpen(null);
		setEditing(bill);
		go("new");
	};
	const remove = useCallback(
		(bill: ShopBill) => {
			if (!window.confirm(tr(lang, `Delete ${bill.invoiceNumber}? This cannot be undone.`, `${bill.invoiceNumber} हटाएँ? यह वापस नहीं आएगा।`))) return;
			try {
				deleteShopBill(shop.id, bill.id);
				notify(tr(lang, `${bill.invoiceNumber} deleted.`, `${bill.invoiceNumber} हटा दिया गया।`));
				setOpen(null);
				if (editing?.id === bill.id) setEditing(null);
			} catch (e) {
				notify(tr(lang, `Bill could not be deleted: ${(e as Error).message}`, `बिल हटाया नहीं जा सका: ${(e as Error).message}`));
			}
		},
		[lang, notify, shop.id, editing],
	);

	const saved = (bill: ShopBill, wasEdit: boolean) => {
		notify(wasEdit ? tr(lang, "Bill updated successfully.", "बिल अपडेट हो गया।") : tr(lang, "Bill generated successfully.", "बिल बन गया।"));
		setEditing(null);
		setOpen({ bill, generated: true });
	};

	const subTabs: { id: View; en: string; hi: string; icon: "wallet" | "plus" | "clock" }[] = [
		{ id: "overview", en: "Sales", hi: "बिक्री", icon: "wallet" },
		{ id: "new", en: editing ? "Edit bill" : "New bill", hi: editing ? "बिल बदलें" : "नया बिल", icon: "plus" },
		{ id: "history", en: "History", hi: "सभी बिल", icon: "clock" },
	];

	return (
		<div className="space-y-5">
			{/* Section switch */}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div role="tablist" aria-label={tr(lang, "Billing sections", "बिलिंग के हिस्से")} className="grid shrink-0 grid-cols-3 gap-1 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80 sm:inline-grid">
					{subTabs.map((t) => (
						<button
							key={t.id}
							type="button"
							role="tab"
							aria-selected={view === t.id}
							onClick={() => go(t.id)}
							className={`inline-flex min-h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-sm font-semibold transition sm:px-4 ${
								view === t.id ? "bg-[#0A7BBF] text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
							}`}
						>
							<Icon name={t.icon} className="h-4 w-4" />
							<T en={t.en} hi={t.hi} />
						</button>
					))}
				</div>
				<p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500 sm:max-w-sm sm:text-right">
					<Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 sm:order-last" />
					<T
						en="Bills you make here are saved only on this phone or computer. Clearing the browser data removes them, so download the PDF to keep a copy."
						hi="यहाँ बने बिल सिर्फ़ इसी फ़ोन या कंप्यूटर पर सेव होते हैं। ब्राउज़र का डेटा मिटाने पर ये हट जाते हैं, इसलिए कॉपी रखने के लिए PDF डाउनलोड करें।"
					/>
				</p>
			</div>

			{view === "overview" && <Overview bills={bills} details={details} onNew={() => { setEditing(null); go("new"); }} onHistory={() => go("history")} onOpen={(b) => setOpen({ bill: b, generated: false })} onEdit={edit} onDelete={remove} onGoAccount={onGoAccount} />}
			{view === "new" && (
				<ShopBillForm key={editing?.id ?? "new"} shopId={shop.id} shop={details} editing={editing} onSaved={saved} onCancelEdit={() => setEditing(null)} />
			)}
			{view === "history" && <History bills={bills} onOpen={(b) => setOpen({ bill: b, generated: false })} onEdit={edit} onDelete={remove} onNew={() => { setEditing(null); go("new"); }} />}

			{open && <ShopBillViewer bill={open.bill} title={open.generated ? "generated" : "view"} onClose={() => setOpen(null)} onEdit={edit} onDelete={remove} notify={notify} />}
		</div>
	);
}

/* ------------------------------------------------------------------ */

type RowActions = { onOpen: (b: ShopBill) => void; onEdit: (b: ShopBill) => void; onDelete: (b: ShopBill) => void };

function Overview({
	bills,
	details,
	onNew,
	onHistory,
	onGoAccount,
	...actions
}: { bills: ShopBill[]; details: ShopDetails; onNew: () => void; onHistory: () => void; onGoAccount: () => void } & RowActions) {
	const todaySales = calculateTodaySales(bills);
	const today = billDay({ createdAt: new Date().toISOString() });
	const todayCount = bills.filter((b) => billDay(b) === today).length;

	return (
		<div className="space-y-5">
			<div className="grid grid-cols-3 gap-2 sm:gap-3">
				<Stat icon="bill" tone="sky" label={<T en="Total bills" hi="कुल बिल" />} value={String(bills.length)} />
				<Stat icon="wallet" tone="emerald" label={<T en="Today's sales" hi="आज की बिक्री" />} value={formatINR(todaySales)} />
				<Stat icon="clock" tone="violet" label={<T en="Bills today" hi="आज के बिल" />} value={String(todayCount)} />
			</div>

			<div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
				<section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
					<div className="flex items-center justify-between gap-3">
						<h3 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>
							<T en="Recent bills" hi="हाल के बिल" />
						</h3>
						{bills.length > 0 && (
							<button type="button" onClick={onHistory} className="inline-flex items-center gap-1 text-sm font-semibold text-[#0A7BBF] hover:underline">
								<T en="View history" hi="सभी बिल देखें" /> <Icon name="chevronRight" className="h-4 w-4" />
							</button>
						)}
					</div>
					{bills.length ? (
						<BillList bills={bills.slice(0, 5)} {...actions} />
					) : (
						<div className="flex flex-col items-center px-4 py-10 text-center">
							<span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
								<Icon name="bill" />
							</span>
							<p className="mt-3 font-semibold text-slate-800">
								<T en="No bills yet" hi="अभी कोई बिल नहीं" />
							</p>
							<p className="mt-1 text-sm text-slate-500">
								<T en="Create your first customer bill." hi="अपने ग्राहक का पहला बिल बनाएँ।" />
							</p>
						</div>
					)}
					<button
						type="button"
						onClick={onNew}
						className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#0A7BBF] to-[#0E9EC4] text-base font-semibold text-white shadow-md shadow-sky-600/20 transition hover:brightness-105"
					>
						<Icon name="plus" className="h-5 w-5" /> {bills.length ? <T en="New bill" hi="नया बिल" /> : <T en="Create bill" hi="बिल बनाएँ" />}
					</button>
				</section>

				<section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
					<h3 className="font-semibold text-slate-900" style={{ fontSize: "1rem", lineHeight: 1.4 }}>
						<T en="Printed on your bills" hi="आपके बिल पर छपेगा" />
					</h3>
					<div className="mt-3 space-y-1 text-sm text-slate-600">
						<p className="font-semibold text-slate-900">{details.shopName}</p>
						{details.shopAddress && <p>{details.shopAddress}</p>}
						{details.shopMobile && (
							<p>
								<T en="Mobile" hi="मोबाइल" />: {details.shopMobile}
							</p>
						)}
						{details.shopEmail && (
							<p className="break-all">
								<T en="Email" hi="ईमेल" />: {details.shopEmail}
							</p>
						)}
						{details.gstNumber && <p>GST: {details.gstNumber}</p>}
					</div>
					<button type="button" onClick={onGoAccount} className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-200">
						<Icon name="edit" className="h-4 w-4" /> <T en="Change in Account" hi="अकाउंट में बदलें" />
					</button>
					<p className="mt-2 text-xs text-slate-500">
						<T en="New bills use your latest shop details. Bills already made keep theirs." hi="नए बिलों पर आपकी दुकान की नई जानकारी छपेगी। पहले बने बिल वैसे ही रहेंगे।" />
					</p>
				</section>
			</div>
		</div>
	);
}

function Stat({ icon, tone, label, value }: { icon: "bill" | "wallet" | "clock"; tone: "sky" | "emerald" | "violet"; label: ReactNode; value: string }) {
	const tones = { sky: "bg-sky-50 text-[#0A7BBF]", emerald: "bg-emerald-50 text-emerald-600", violet: "bg-violet-50 text-violet-600" };
	return (
		<article className="flex min-w-0 flex-col items-start gap-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200/80 sm:flex-row sm:items-center sm:gap-4 sm:rounded-3xl sm:p-5 lg:flex-col lg:items-start xl:flex-row xl:items-center">
			<span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 sm:rounded-2xl ${tones[tone]}`}>
				<Icon name={icon} className="h-5 w-5 sm:h-6 sm:w-6" />
			</span>
			<div className="w-full min-w-0">
				<p className="truncate text-xs text-slate-500 sm:text-sm">{label}</p>
				<p className="truncate text-lg font-bold tabular-nums text-slate-900 sm:text-2xl">{value}</p>
			</div>
		</article>
	);
}

/* ------------------------------------------------------------------ */

function History({ bills, onNew, ...actions }: { bills: ShopBill[]; onNew: () => void } & RowActions) {
	const lang = useLang();
	const [search, setSearch] = useState("");
	const [date, setDate] = useState("");
	const [sort, setSort] = useState<"newest" | "oldest">("newest");

	const shown = useMemo(() => {
		const term = search.trim().toLowerCase();
		return bills
			.filter((b) => !term || b.invoiceNumber.toLowerCase().includes(term) || b.customer.name.toLowerCase().includes(term) || b.customer.mobile.includes(term))
			.filter((b) => !date || billDay(b) === date)
			.sort((a, b) => {
				const d = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
				return sort === "newest" ? -d : d;
			});
	}, [bills, search, date, sort]);

	const control = "h-12 rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-[#0A7BBF] focus:outline-none focus:ring-4 focus:ring-[#0A7BBF]/15";

	return (
		<section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
			<div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_11rem_10rem]">
				<label className="relative block">
					<Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
					<input
						type="search"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder={tr(lang, "Search name, mobile or invoice", "नाम, मोबाइल या बिल नंबर खोजें")}
						aria-label={tr(lang, "Search bills", "बिल खोजें")}
						className={`${control} w-full pl-11`}
					/>
				</label>
				<input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label={tr(lang, "Bill date", "बिल की तारीख़")} className={control} />
				<select value={sort} onChange={(e) => setSort(e.target.value as "newest" | "oldest")} aria-label={tr(lang, "Sort", "क्रम")} className={control}>
					<option value="newest">{tr(lang, "Newest first", "नए पहले")}</option>
					<option value="oldest">{tr(lang, "Oldest first", "पुराने पहले")}</option>
				</select>
			</div>

			{shown.length ? (
				<>
					<p className="mt-4 text-sm text-slate-500">
						<T en={`${shown.length} ${shown.length === 1 ? "bill" : "bills"} · ${formatINR(shown.reduce((s, b) => s + b.grandTotal, 0))}`} hi={`${shown.length} बिल · ${formatINR(shown.reduce((s, b) => s + b.grandTotal, 0))}`} />
					</p>
					<BillList bills={shown} {...actions} showMobile />
				</>
			) : (
				<div className="flex flex-col items-center px-4 py-12 text-center">
					<span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
						<Icon name="search" />
					</span>
					<p className="mt-3 font-semibold text-slate-800">
						{bills.length ? <T en="No bills found" hi="कोई बिल नहीं मिला" /> : <T en="No bills yet" hi="अभी कोई बिल नहीं" />}
					</p>
					<p className="mt-1 text-sm text-slate-500">
						{bills.length ? <T en="Try changing the search or date filter." hi="खोज या तारीख़ बदलकर देखें।" /> : <T en="Create your first customer bill." hi="अपने ग्राहक का पहला बिल बनाएँ।" />}
					</p>
					{!bills.length && (
						<button type="button" onClick={onNew} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0A7BBF] px-4 text-sm font-semibold text-white hover:bg-[#0868A3]">
							<Icon name="plus" className="h-4 w-4" /> <T en="Create bill" hi="बिल बनाएँ" />
						</button>
					)}
				</div>
			)}
		</section>
	);
}

/** Bills with their actions: View, Edit, Download PDF, Print, WhatsApp, Delete. */
function BillList({ bills, onOpen, onEdit, onDelete, showMobile }: { bills: ShopBill[]; showMobile?: boolean } & RowActions) {
	const lang = useLang();
	const { notify } = useToast();
	const actions = useShopBillActions(null, notify);
	const iconBtn = "flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-wait disabled:opacity-50";

	return (
		<ul className="mt-3 divide-y divide-slate-100">
			{bills.map((b) => (
				<li key={b.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-4">
					<button type="button" onClick={() => onOpen(b)} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left">
						<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0A7BBF]">
							<Icon name="bill" className="h-5 w-5" />
						</span>
						<span className="min-w-0 flex-1">
							<span className="block truncate font-semibold text-slate-900">{b.customer.name}</span>
							<span className="block truncate text-xs text-slate-500">
								{b.invoiceNumber} · {formatBillDate(b.createdAt)}
								{showMobile && ` · ${b.customer.mobile}`}
							</span>
						</span>
						<span className="shrink-0 font-bold tabular-nums text-slate-900">{formatINR(b.grandTotal)}</span>
					</button>
					<div className="-mx-1 flex justify-end gap-0.5 sm:mx-0">
						<button type="button" className={iconBtn} title={tr(lang, "View", "देखें")} aria-label={tr(lang, `View ${b.invoiceNumber}`, `${b.invoiceNumber} देखें`)} onClick={() => onOpen(b)}>
							<Icon name="eye" className="h-4.5 w-4.5" />
						</button>
						<button type="button" className={iconBtn} title={tr(lang, "Edit bill", "बिल बदलें")} aria-label={tr(lang, `Edit ${b.invoiceNumber}`, `${b.invoiceNumber} बदलें`)} onClick={() => onEdit(b)}>
							<Icon name="edit" className="h-4.5 w-4.5" />
						</button>
						<button type="button" className={iconBtn} disabled={actions.busy === "download"} title={tr(lang, "Download PDF", "PDF डाउनलोड")} aria-label={tr(lang, `Download ${b.invoiceNumber} PDF`, `${b.invoiceNumber} की PDF डाउनलोड करें`)} onClick={() => actions.download(b)}>
							<Icon name="download" className="h-4.5 w-4.5" />
						</button>
						<button type="button" className={iconBtn} title={tr(lang, "Print", "प्रिंट")} aria-label={tr(lang, `Print ${b.invoiceNumber}`, `${b.invoiceNumber} प्रिंट करें`)} onClick={() => actions.print(b)}>
							<PrintIcon className="h-4.5 w-4.5" />
						</button>
						<button type="button" className={`${iconBtn} hover:text-emerald-600`} disabled={actions.busy === "share"} title={tr(lang, "Share via WhatsApp", "WhatsApp पर भेजें")} aria-label={tr(lang, `Share ${b.invoiceNumber} via WhatsApp`, `${b.invoiceNumber} WhatsApp पर भेजें`)} onClick={() => actions.share(b)}>
							<WhatsAppIcon className="h-4.5 w-4.5" />
						</button>
						<button type="button" className={`${iconBtn} hover:bg-red-50 hover:text-red-600`} title={tr(lang, "Delete", "हटाएँ")} aria-label={tr(lang, `Delete ${b.invoiceNumber}`, `${b.invoiceNumber} हटाएँ`)} onClick={() => onDelete(b)}>
							<Icon name="trash" className="h-4.5 w-4.5" />
						</button>
					</div>
				</li>
			))}
		</ul>
	);
}
