"use client";

import { useMemo, useState, type ReactNode } from "react";
import { T } from "@/components/i18n/T";
import { formatINR } from "@/lib/billing";
import { useLang, tr } from "@/lib/i18n-client";
import { formatDay, formatTime, PAYMENT_MODE_LABEL_HI, TIME_ZONE } from "@/lib/khata";
import type { LedgerEntry } from "@/lib/db/ledger";
import { Icon } from "./icons";

export { formatDay };

/**
 * An entry's label in both languages. The server builds it in English ("Bill BILL-…", "Order #…",
 * "Amount due", "Payment received"); the Hindi keeps the number and falls back to the English.
 */
export function entryLabel(e: LedgerEntry): ReactNode {
	let hi = e.label;
	if (e.type === "bill" && e.label.startsWith("Bill ")) hi = `बिल ${e.label.slice(5)}`;
	else if (e.type === "order" && e.label.startsWith("Order ")) hi = `ऑर्डर ${e.label.slice(6)}`;
	else if (e.type === "due" && e.label === "Amount due") hi = "बकाया राशि";
	else if (e.type === "payment" && e.label === "Payment received") hi = "भुगतान मिला";
	return <T en={e.label} hi={hi} />;
}

/** An entry's note in both languages (the admin's own words stay as typed). */
function entryNote(e: LedgerEntry): ReactNode {
	if (!e.note) return null;
	let hi = e.note;
	const bill = e.type === "bill" ? /^(\d+) items?(?: · for order (#\S+))?$/.exec(e.note) : null;
	if (bill) hi = `${bill[1]} आइटम${bill[2] ? ` · ऑर्डर ${bill[2]} का` : ""}`;
	else if (e.type === "order" && e.note === "Delivered · bill to follow (before GST)") hi = "डिलीवर हो गया · बिल बाद में आएगा (GST से पहले)";
	else if (e.type === "payment" && e.mode) hi = [PAYMENT_MODE_LABEL_HI[e.mode], e.memo].filter(Boolean).join(" · ");
	return <T en={e.note} hi={hi} />;
}

/** Balance due (big), with how much of the total has been paid, plus total bought and total paid. */
export function KhataSummary({ billed, paid, balance, unbilledOrders = 0 }: { billed: number; paid: number; balance: number; unbilledOrders?: number }) {
	const due = balance > 0.005;
	const advance = balance < -0.005;
	const pct = billed > 0 ? Math.min(100, Math.round((paid / billed) * 100)) : 0;
	return (
		<div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-[1.4fr_1fr_1fr]">
			<div
				className={`relative col-span-2 overflow-hidden rounded-3xl p-5 text-white shadow-lg sm:p-6 xl:col-span-1 ${
					due ? "bg-linear-to-br from-rose-500 to-red-600 shadow-red-500/20" : "bg-linear-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20"
				}`}
			>
				<div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
				<div className="pointer-events-none absolute -bottom-16 right-10 h-32 w-32 rounded-full bg-white/10" />
				<p className="relative flex items-center gap-2 text-sm font-medium text-white/90">
					<Icon name="wallet" className="h-4 w-4" />
					{advance ? <T en="Paid in advance" hi="एडवांस में चुकाया" /> : due ? <T en="Balance due" hi="बकाया" /> : <T en="Balance" hi="बैलेंस" />}
				</p>
				<p className="relative mt-2 text-3xl font-bold tabular-nums tracking-tight sm:text-4xl" data-testid="balance">
					{formatINR(Math.abs(balance))}
				</p>
				<p className="relative mt-1 text-sm text-white/85">{due ? <T en="Still to pay" hi="अभी चुकाना है" /> : advance ? <T en="More paid than billed" hi="बिल से ज़्यादा भुगतान किया" /> : <T en="All paid up. Thank you!" hi="सब चुका दिया। धन्यवाद!" />}</p>
				{billed > 0 && (
					<div className="relative mt-4">
						<div className="h-2 overflow-hidden rounded-full bg-white/25">
							<div className="h-full rounded-full bg-white transition-all" style={{ width: `${pct}%` }} />
						</div>
						<p className="mt-1.5 text-xs text-white/85">
							<T en={`${pct}% of the total paid`} hi={`कुल का ${pct}% चुका दिया`} />
						</p>
					</div>
				)}
			</div>
			<Stat
				icon="bill"
				tone="sky"
				label={<T en="Total bought" hi="कुल ख़रीद" />}
				value={billed}
				hint={
					unbilledOrders > 0 ? (
						<T
							en={`Includes ${unbilledOrders} delivered order${unbilledOrders === 1 ? "" : "s"} not billed yet`}
							hi={`${unbilledOrders} डिलीवर हुए ऑर्डर शामिल हैं जिनका बिल अभी नहीं बना`}
						/>
					) : (
						<T en="Bills and amounts due" hi="बिल और बकाया रकम" />
					)
				}
			/>
			<Stat icon="check" tone="emerald" label={<T en="Total paid" hi="कुल भुगतान" />} value={paid} hint={<T en="Payments received by Jai Mata Di" hi="जय माता दी को मिले भुगतान" />} />
		</div>
	);
}

function Stat({ icon, tone, label, value, hint }: { icon: "bill" | "check"; tone: "sky" | "emerald"; label: ReactNode; value: number; hint: ReactNode }) {
	return (
		<div className="flex items-center gap-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
			<span className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl sm:flex ${tone === "sky" ? "bg-sky-50 text-sky-600" : "bg-emerald-50 text-emerald-600"}`}>
				<Icon name={icon} />
			</span>
			<div className="min-w-0">
				<p className="text-sm font-medium text-slate-500">{label}</p>
				<p className="mt-1 text-xl font-bold tabular-nums tracking-tight text-slate-900 sm:text-2xl">{formatINR(value)}</p>
				<p className="mt-0.5 text-xs leading-snug text-slate-500">{hint}</p>
			</div>
		</div>
	);
}

const TYPE_STYLE: Record<LedgerEntry["type"], { icon: "bill" | "truck" | "arrowUp" | "arrowDown"; bubble: string; tag: string; tagHi: string; tagCls: string }> = {
	bill: { icon: "bill", bubble: "bg-sky-50 text-sky-600", tag: "Bill", tagHi: "बिल", tagCls: "bg-sky-50 text-sky-700" },
	order: { icon: "truck", bubble: "bg-amber-50 text-amber-600", tag: "Delivered", tagHi: "डिलीवर हो गया", tagCls: "bg-amber-50 text-amber-700" },
	due: { icon: "arrowUp", bubble: "bg-rose-50 text-rose-600", tag: "Due", tagHi: "बकाया", tagCls: "bg-rose-50 text-rose-700" },
	payment: { icon: "arrowDown", bubble: "bg-emerald-50 text-emerald-600", tag: "Paid", tagHi: "चुकाया", tagCls: "bg-emerald-50 text-emerald-700" },
};

type Filter = "all" | "owed" | "paid";

/** "December 2026" heading for an entry, in IST. */
const monthOf = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: TIME_ZONE });

/**
 * The khata, newest first and grouped by month. Each line shows what it was, when, the amount
 * (+ owed / − paid) and the balance after it. Pass `onEdit` / `onDelete` (admin only) to show
 * edit and delete buttons on entries added by hand; customers only ever see it.
 */
export function KhataLedger({
	entries,
	onEdit,
	onDelete,
	busyId,
	emptyText = <T en="Nothing in the khata yet." hi="खाते में अभी कुछ नहीं है।" />,
}: {
	entries: LedgerEntry[];
	onEdit?: (e: LedgerEntry) => void;
	onDelete?: (e: LedgerEntry) => void;
	busyId?: string | null;
	emptyText?: ReactNode;
}) {
	const lang = useLang();
	const [filter, setFilter] = useState<Filter>("all");
	const shown = useMemo(() => entries.filter((e) => filter === "all" || (filter === "paid" ? e.credit > 0 : e.debit > 0)), [entries, filter]);
	const groups = useMemo(() => {
		const out: { month: string; items: LedgerEntry[] }[] = [];
		for (const e of shown) {
			const m = monthOf(e.at);
			if (out.at(-1)?.month === m) out.at(-1)!.items.push(e);
			else out.push({ month: m, items: [e] });
		}
		return out;
	}, [shown]);

	if (entries.length === 0) {
		return (
			<div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-slate-200 bg-white/60 px-6 py-12 text-center">
				<span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
					<Icon name="khata" />
				</span>
				<p className="mt-3 text-sm text-slate-500">{emptyText}</p>
			</div>
		);
	}

	const counts = { all: entries.length, owed: entries.filter((e) => e.debit > 0).length, paid: entries.filter((e) => e.credit > 0).length };

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap gap-2" role="group" aria-label={tr(lang, "Show", "दिखाएँ")}>
				{(
					[
						["all", "All", "सभी"],
						["owed", "Bought / due", "ख़रीद / बकाया"],
						["paid", "Payments", "भुगतान"],
					] as const
				).map(([id, label, labelHi]) => (
					<button
						key={id}
						type="button"
						onClick={() => setFilter(id)}
						aria-pressed={filter === id}
						className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
							filter === id ? "bg-slate-900 text-white shadow-sm" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
						}`}
					>
						<T en={label} hi={labelHi} /> <span className={filter === id ? "text-white/70" : "text-slate-400"}>{counts[id]}</span>
					</button>
				))}
			</div>

			{groups.length === 0 && (
				<p className="rounded-2xl bg-white px-5 py-8 text-center text-sm text-slate-500 ring-1 ring-slate-200">
					<T en="No entries of this kind." hi="इस तरह की कोई एंट्री नहीं है।" />
				</p>
			)}

			{groups.map((g) => (
				<section key={g.month} aria-label={g.month}>
					<p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500">{g.month}</p>
					<ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80">
						{g.items.map((e) => {
							const t = TYPE_STYLE[e.type];
							const owed = e.debit > 0;
							return (
								<li key={`${e.type}-${e.id}`} className="flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-5" data-testid="khata-row">
									<span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${t.bubble}`}>
										<Icon name={t.icon} className="h-5 w-5" />
									</span>
									<div className="min-w-0 flex-1">
										<p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
											<span className="truncate font-semibold text-slate-900">{entryLabel(e)}</span>
											<span className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${t.tagCls}`}>
												<T en={t.tag} hi={t.tagHi} />
											</span>
										</p>
										<p className="mt-0.5 text-xs text-slate-500">
											{formatDay(e.at)}
											{e.timed && <> · {formatTime(e.at)}</>}
										</p>
										{e.note && <p className="mt-0.5 truncate text-xs text-slate-600">{entryNote(e)}</p>}
									</div>
									<div className="shrink-0 text-right">
										<p className={`font-bold tabular-nums ${owed ? "text-rose-600" : "text-emerald-600"}`}>
											{owed ? "+" : "−"}
											{formatINR(owed ? e.debit : e.credit)}
										</p>
										<p className="mt-0.5 text-xs tabular-nums text-slate-500">
												<T en="Bal" hi="बाकी" /> {formatINR(e.balance)}
											</p>
									</div>
									{(onEdit || onDelete) && (
										<div className="flex w-[72px] shrink-0 justify-end gap-1">
											{e.editable && onEdit && (
												<button
													type="button"
													onClick={() => onEdit(e)}
													className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
													aria-label={`Edit ${e.label.toLowerCase()} of ${formatINR(e.debit || e.credit)} on ${formatDay(e.at)}`}
												>
													<Icon name="edit" className="h-4 w-4" />
												</button>
											)}
											{e.editable && onDelete && (
												<button
													type="button"
													onClick={() => onDelete(e)}
													disabled={busyId === e.id}
													className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
													aria-label={`Delete ${e.label.toLowerCase()} of ${formatINR(e.debit || e.credit)} on ${formatDay(e.at)}`}
												>
													<Icon name="trash" className="h-4 w-4" />
												</button>
											)}
										</div>
									)}
								</li>
							);
						})}
					</ul>
				</section>
			))}
		</div>
	);
}
