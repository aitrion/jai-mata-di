"use client";

import { formatINR } from "@/lib/billing";
import type { LedgerEntry } from "@/lib/db/ledger";

/** "2026-12-14" → "14 Dec 2026" */
export function formatDay(value: string): string {
	const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
	return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

/** Three tiles: balance due, total billed, total paid. */
export function KhataSummary({ billed, paid, balance }: { billed: number; paid: number; balance: number }) {
	const due = balance > 0.005;
	const advance = balance < -0.005;
	return (
		<div className="grid gap-3 sm:grid-cols-3">
			<div className={`rounded-2xl border p-4 sm:p-5 ${due ? "border-red-200 bg-red-50" : "border-emerald-200 bg-emerald-50"}`}>
				<p className={`text-xs font-semibold uppercase tracking-wider ${due ? "text-red-700" : "text-emerald-700"}`}>
					{advance ? "Paid in advance" : "Balance due"}
				</p>
				<p className={`mt-1 text-2xl font-bold tabular-nums sm:text-3xl ${due ? "text-red-700" : "text-emerald-700"}`}>{formatINR(Math.abs(balance))}</p>
				<p className={`mt-0.5 text-xs ${due ? "text-red-700/80" : "text-emerald-700/80"}`}>{due ? "Still to pay" : advance ? "More paid than billed" : "All paid up"}</p>
			</div>
			<div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
				<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total billed</p>
				<p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">{formatINR(billed)}</p>
			</div>
			<div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
				<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total paid</p>
				<p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">{formatINR(paid)}</p>
			</div>
		</div>
	);
}

/**
 * The khata (ledger), newest first: each bill adds to the balance, each payment takes it off.
 * Pass `onDeletePayment` (admin only) to show a remove button on payments.
 */
export function KhataTable({ entries, onDeletePayment, busyId }: { entries: LedgerEntry[]; onDeletePayment?: (id: string) => void; busyId?: string | null }) {
	if (entries.length === 0) {
		return <p className="rounded-xl border-2 border-dashed border-slate-200 px-6 py-10 text-center text-sm text-slate-500">No bills or payments yet.</p>;
	}
	return (
		<div className="overflow-x-auto rounded-xl border border-slate-200">
			<table className="w-full min-w-152 border-collapse text-sm">
				<thead>
					<tr className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
						<th className="px-4 py-3">Date</th>
						<th className="px-4 py-3">Details</th>
						<th className="px-4 py-3 text-right">Bill (+)</th>
						<th className="px-4 py-3 text-right">Paid (−)</th>
						<th className="px-4 py-3 text-right">Balance</th>
						{onDeletePayment && <th className="w-12 px-2 py-3"><span className="sr-only">Remove</span></th>}
					</tr>
				</thead>
				<tbody>
					{entries.map((e) => (
						<tr key={`${e.type}-${e.id}`} className="border-t border-slate-100 align-top">
							<td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDay(e.date)}</td>
							<td className="px-4 py-3">
								<p className={`font-medium ${e.type === "payment" ? "text-emerald-700" : "text-slate-900"}`}>{e.label}</p>
								{e.note && <p className="mt-0.5 text-xs text-slate-500">{e.note}</p>}
							</td>
							<td className="px-4 py-3 text-right tabular-nums text-slate-900">{e.debit ? formatINR(e.debit) : ""}</td>
							<td className="px-4 py-3 text-right tabular-nums text-emerald-700">{e.credit ? formatINR(e.credit) : ""}</td>
							<td className={`px-4 py-3 text-right font-semibold tabular-nums ${e.balance > 0.005 ? "text-red-700" : "text-slate-900"}`}>{formatINR(e.balance)}</td>
							{onDeletePayment && (
								<td className="px-2 py-2 text-right">
									{e.type === "payment" && (
										<button
											type="button"
											onClick={() => onDeletePayment(e.id)}
											disabled={busyId === e.id}
											className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
											aria-label={`Remove payment of ${formatINR(e.credit)} on ${formatDay(e.date)}`}
										>
											<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
												<path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
											</svg>
										</button>
									)}
								</td>
							)}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
