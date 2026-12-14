"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import { formatINR } from "@/lib/billing";
import { formatDay, fromLocalInput, PAYMENT_MODE_LABEL, PAYMENT_MODES, toLocalInput, type KhataKind, type PaymentMode } from "@/lib/khata";
import type { LedgerEntry } from "@/lib/db/ledger";
import { KhataLedger } from "@/components/customer/khata";
import { Icon } from "@/components/customer/icons";

type Draft = { id: string | null; kind: KhataKind; amount: string; at: string; mode: PaymentMode; note: string };

const fresh = (kind: KhataKind): Draft => ({ id: null, kind, amount: "", at: toLocalInput(new Date().toISOString()), mode: "cash", note: "" });

/**
 * The admin's view of one shop's khata: add an amount due (udhaar) or a payment received, with
 * date and time, and edit or delete entries added by hand. The shop sees the same khata read-only.
 */
export default function ShopKhata({ shopId, entries, balance }: { shopId: string; entries: LedgerEntry[]; balance: number }) {
	const router = useRouter();
	const { notify } = useToast();
	const [draft, setDraft] = useState<Draft | null>(null);
	const [busyId, setBusyId] = useState<string | null>(null);

	const edit = (e: LedgerEntry) =>
		setDraft({
			id: e.id,
			kind: e.type === "payment" ? "payment" : "due",
			amount: String(e.debit || e.credit),
			at: toLocalInput(e.at),
			mode: e.mode ?? "cash",
			note: e.memo ?? "",
		});

	async function remove(e: LedgerEntry) {
		const what = e.type === "payment" ? "payment" : "amount due";
		if (!window.confirm(`Delete this ${what} of ${formatINR(e.debit || e.credit)} from ${formatDay(e.at)}? The shop will no longer see it.`)) return;
		setBusyId(e.id);
		try {
			const res = await fetch(`/api/admin/khata/${e.id}`, { method: "DELETE" });
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.error || "Couldn't delete the entry");
			notify("Entry deleted");
			router.refresh();
		} catch (err) {
			notify((err as Error).message);
		} finally {
			setBusyId(null);
		}
	}

	return (
		<div className="space-y-5">
			<div className="flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 sm:flex-row sm:items-center sm:justify-between sm:p-5">
				<div>
					<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>
						Khata entries
					</h2>
					<p className="text-sm text-slate-500">Bills and delivered orders are added on their own. Add anything else here.</p>
				</div>
				<div className="grid grid-cols-2 gap-2 sm:flex">
					<button
						type="button"
						onClick={() => setDraft(fresh("due"))}
						className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
					>
						<Icon name="plus" className="h-4 w-4" /> Amount due
					</button>
					<button
						type="button"
						onClick={() => setDraft(fresh("payment"))}
						className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
					>
						<Icon name="plus" className="h-4 w-4" /> Payment received
					</button>
				</div>
			</div>

			<KhataLedger entries={entries} onEdit={edit} onDelete={remove} busyId={busyId} emptyText="No bills, orders or payments yet. Add an amount due or a payment above." />

			{draft && (
				<EntryForm
					shopId={shopId}
					draft={draft}
					balance={balance}
					onClose={() => setDraft(null)}
					onSaved={(msg) => {
						setDraft(null);
						notify(msg);
						router.refresh();
					}}
				/>
			)}
		</div>
	);
}

function EntryForm({ shopId, draft: initial, balance, onClose, onSaved }: { shopId: string; draft: Draft; balance: number; onClose: () => void; onSaved: (msg: string) => void }) {
	const [d, setD] = useState(initial);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const amountRef = useRef<HTMLInputElement>(null);
	const closeRef = useRef(onClose);
	useEffect(() => {
		closeRef.current = onClose;
	}, [onClose]);
	const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
	const isPayment = d.kind === "payment";

	useEffect(() => {
		amountRef.current?.focus();
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
		window.addEventListener("keydown", onKey);
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			window.removeEventListener("keydown", onKey);
			document.body.style.overflow = prev;
		};
	}, []);

	async function save(e: React.FormEvent) {
		e.preventDefault();
		setError("");
		const amount = Number(d.amount);
		if (!(amount > 0)) return setError("Enter an amount more than ₹0");
		if (!d.at) return setError("Pick the date and time");
		setSaving(true);
		try {
			const res = await fetch(d.id ? `/api/admin/khata/${d.id}` : "/api/admin/khata", {
				method: d.id ? "PUT" : "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ shopId, kind: d.kind, amount, at: fromLocalInput(d.at), mode: isPayment ? d.mode : undefined, note: d.note.trim() }),
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.error || "Couldn't save. Please try again.");
			onSaved(d.id ? "Entry updated" : isPayment ? `Payment of ${formatINR(amount)} added` : `Amount due of ${formatINR(amount)} added`);
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setSaving(false);
		}
	}

	const field = "h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15";

	return (
		<div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/50 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
			<form
				onSubmit={save}
				onClick={(e) => e.stopPropagation()}
				role="dialog"
				aria-modal="true"
				aria-labelledby="khata-form-title"
				className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-6"
			>
				<div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />
				<div className="flex items-start justify-between gap-3">
					<h2 id="khata-form-title" className="font-semibold text-slate-900" style={{ fontSize: "1.25rem", lineHeight: 1.3 }}>
						{d.id ? "Edit entry" : isPayment ? "Payment received" : "Add amount due"}
					</h2>
					<button type="button" onClick={onClose} className="-mr-2 -mt-1 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
						<Icon name="x" />
					</button>
				</div>

				<div className="mt-4 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1" role="radiogroup" aria-label="Type of entry">
					{(
						[
							["due", "Amount due (+)", "text-rose-700"],
							["payment", "Payment (−)", "text-emerald-700"],
						] as const
					).map(([k, label, cls]) => (
						<button
							key={k}
							type="button"
							role="radio"
							aria-checked={d.kind === k}
							onClick={() => set({ kind: k })}
							className={`rounded-xl py-2.5 text-sm font-semibold transition ${d.kind === k ? `bg-white shadow-sm ${cls}` : "text-slate-500 hover:text-slate-800"}`}
						>
							{label}
						</button>
					))}
				</div>

				<div className="mt-4 space-y-4">
					<div>
						<div className="flex items-baseline justify-between">
							<label htmlFor="kh-amount" className="text-sm font-medium text-slate-700">
								Amount
							</label>
							{isPayment && balance > 0 && (
								<button type="button" onClick={() => set({ amount: String(balance) })} className="text-xs font-semibold text-primary hover:underline">
									Full balance {formatINR(balance)}
								</button>
							)}
						</div>
						<div className="relative mt-1.5">
							<span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-slate-400">₹</span>
							<input
								ref={amountRef}
								id="kh-amount"
								type="number"
								inputMode="decimal"
								min="0.01"
								step="0.01"
								required
								value={d.amount}
								onChange={(e) => set({ amount: e.target.value })}
								placeholder="0.00"
								className={`${field} pl-9 text-lg font-semibold tabular-nums`}
							/>
						</div>
					</div>

					<div>
						<label htmlFor="kh-at" className="text-sm font-medium text-slate-700">
							Date and time
						</label>
						<input id="kh-at" type="datetime-local" required value={d.at} onChange={(e) => set({ at: e.target.value })} className={`${field} mt-1.5`} />
					</div>

					{isPayment && (
						<fieldset>
							<legend className="text-sm font-medium text-slate-700">Paid by</legend>
							<div className="mt-1.5 flex flex-wrap gap-2">
								{PAYMENT_MODES.map((m) => (
									<button
										key={m}
										type="button"
										aria-pressed={d.mode === m}
										onClick={() => set({ mode: m })}
										className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
											d.mode === m ? "bg-emerald-600 text-white shadow-sm" : "bg-white text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50"
										}`}
									>
										{PAYMENT_MODE_LABEL[m]}
									</button>
								))}
							</div>
						</fieldset>
					)}

					<div>
						<label htmlFor="kh-note" className="text-sm font-medium text-slate-700">
							Note <span className="font-normal text-slate-400">(optional)</span>
						</label>
						<input
							id="kh-note"
							type="text"
							maxLength={200}
							value={d.note}
							onChange={(e) => set({ note: e.target.value })}
							placeholder={isPayment ? "e.g. UPI ref 1234" : "e.g. Bill no. 45, goods given on credit"}
							className={`${field} mt-1.5`}
						/>
					</div>
				</div>

				{error && (
					<p role="alert" className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
						{error}
					</p>
				)}

				<div className="mt-6 grid grid-cols-2 gap-2">
					<button type="button" onClick={onClose} className="min-h-12 rounded-xl bg-slate-100 text-sm font-semibold text-slate-700 transition hover:bg-slate-200">
						Cancel
					</button>
					<button
						type="submit"
						disabled={saving}
						className={`min-h-12 rounded-xl text-sm font-semibold text-white shadow-sm transition disabled:opacity-60 ${isPayment ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"}`}
					>
						{saving ? "Saving…" : d.id ? "Save changes" : "Save"}
					</button>
				</div>
			</form>
		</div>
	);
}
