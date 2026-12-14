"use client";

import { useMemo, useState } from "react";
import { formatINR } from "@/lib/billing";
import { formatDay, formatTime, TIME_ZONE } from "@/lib/khata";
import type { LedgerEntry } from "@/lib/db/ledger";
import { Icon } from "./icons";

export { formatDay };

/** Balance due (big), with how much of the total has been paid, plus total bought and total paid. */
export function KhataSummary({ billed, paid, balance, unbilledOrders = 0 }: { billed: number; paid: number; balance: number; unbilledOrders?: number }) {
	const due = balance > 0.005;
	const advance = balance < -0.005;
	const pct = billed > 0 ? Math.min(100, Math.round((paid / billed) * 100)) : 0;
	return (
		<div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[1.4fr_1fr_1fr]">
			<div
				className={`relative col-span-2 overflow-hidden rounded-3xl p-5 text-white shadow-lg sm:p-6 lg:col-span-1 ${
					due ? "bg-linear-to-br from-rose-500 to-red-600 shadow-red-500/20" : "bg-linear-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20"
				}`}
			>
				<div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
				<div className="pointer-events-none absolute -bottom-16 right-10 h-32 w-32 rounded-full bg-white/10" />
				<p className="relative flex items-center gap-2 text-sm font-medium text-white/90">
					<Icon name="wallet" className="h-4 w-4" />
					{advance ? "Paid in advance" : due ? "Balance due" : "Balance"}
				</p>
				<p className="relative mt-2 text-3xl font-bold tabular-nums tracking-tight sm:text-4xl" data-testid="balance">
					{formatINR(Math.abs(balance))}
				</p>
				<p className="relative mt-1 text-sm text-white/85">{due ? "Still to pay" : advance ? "More paid than billed" : "All paid up. Thank you!"}</p>
				{billed > 0 && (
					<div className="relative mt-4">
						<div className="h-2 overflow-hidden rounded-full bg-white/25">
							<div className="h-full rounded-full bg-white transition-all" style={{ width: `${pct}%` }} />
						</div>
						<p className="mt-1.5 text-xs text-white/85">{pct}% of the total paid</p>
					</div>
				)}
			</div>
			<Stat icon="bill" tone="sky" label="Total bought" value={billed} hint={unbilledOrders > 0 ? `Includes ${unbilledOrders} delivered order${unbilledOrders === 1 ? "" : "s"} not billed yet` : "Bills and amounts due"} />
			<Stat icon="check" tone="emerald" label="Total paid" value={paid} hint="Payments received by Jai Mata Di" />
		</div>
	);
}

function Stat({ icon, tone, label, value, hint }: { icon: "bill" | "check"; tone: "sky" | "emerald"; label: string; value: number; hint: string }) {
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

const TYPE_STYLE: Record<LedgerEntry["type"], { icon: "bill" | "truck" | "arrowUp" | "arrowDown"; bubble: string; tag: string; tagCls: string }> = {
	bill: { icon: "bill", bubble: "bg-sky-50 text-sky-600", tag: "Bill", tagCls: "bg-sky-50 text-sky-700" },
	order: { icon: "truck", bubble: "bg-amber-50 text-amber-600", tag: "Delivered", tagCls: "bg-amber-50 text-amber-700" },
	due: { icon: "arrowUp", bubble: "bg-rose-50 text-rose-600", tag: "Due", tagCls: "bg-rose-50 text-rose-700" },
	payment: { icon: "arrowDown", bubble: "bg-emerald-50 text-emerald-600", tag: "Paid", tagCls: "bg-emerald-50 text-emerald-700" },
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
	emptyText = "Nothing in the khata yet.",
}: {
	entries: LedgerEntry[];
	onEdit?: (e: LedgerEntry) => void;
	onDelete?: (e: LedgerEntry) => void;
	busyId?: string | null;
	emptyText?: string;
}) {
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
			<div className="flex flex-wrap gap-2" role="group" aria-label="Show">
				{(
					[
						["all", "All"],
						["owed", "Bought / due"],
						["paid", "Payments"],
					] as const
				).map(([id, label]) => (
					<button
						key={id}
						type="button"
						onClick={() => setFilter(id)}
						aria-pressed={filter === id}
						className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
							filter === id ? "bg-slate-900 text-white shadow-sm" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
						}`}
					>
						{label} <span className={filter === id ? "text-white/70" : "text-slate-400"}>{counts[id]}</span>
					</button>
				))}
			</div>

			{groups.length === 0 && <p className="rounded-2xl bg-white px-5 py-8 text-center text-sm text-slate-500 ring-1 ring-slate-200">No entries of this kind.</p>}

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
											<span className="truncate font-semibold text-slate-900">{e.label}</span>
											<span className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${t.tagCls}`}>{t.tag}</span>
										</p>
										<p className="mt-0.5 text-xs text-slate-500">
											{formatDay(e.at)}
											{e.timed && <> · {formatTime(e.at)}</>}
										</p>
										{e.note && <p className="mt-0.5 truncate text-xs text-slate-600">{e.note}</p>}
									</div>
									<div className="shrink-0 text-right">
										<p className={`font-bold tabular-nums ${owed ? "text-rose-600" : "text-emerald-600"}`}>
											{owed ? "+" : "−"}
											{formatINR(owed ? e.debit : e.credit)}
										</p>
										<p className="mt-0.5 text-xs tabular-nums text-slate-500">Bal {formatINR(e.balance)}</p>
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
