"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import { KhataTable } from "@/components/customer/khata";
import { formatINR } from "@/lib/billing";
import type { LedgerEntry } from "@/lib/db/ledger";
import { PAYMENT_MODE_LABEL, PAYMENT_MODES, type PaymentMode } from "@/lib/payments";

const input =
	"h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15";

const todayIndia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

/** Admin: record a payment from this shop, and the shop's khata with a remove button on payments. */
export default function ShopKhata({ shopId, entries, balance }: { shopId: string; entries: LedgerEntry[]; balance: number }) {
	const router = useRouter();
	const { notify } = useToast();
	const [amount, setAmount] = useState("");
	const [date, setDate] = useState(todayIndia);
	const [mode, setMode] = useState<PaymentMode>("cash");
	const [note, setNote] = useState("");
	const [saving, setSaving] = useState(false);
	const [busyId, setBusyId] = useState<string | null>(null);

	async function record(e: React.FormEvent) {
		e.preventDefault();
		setSaving(true);
		try {
			const res = await fetch("/api/admin/payments", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ shopId, amount: Number(amount), date, mode, note }),
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.error || "Couldn't save the payment");
			notify(`Payment of ${formatINR(Number(amount))} recorded`);
			setAmount("");
			setNote("");
			router.refresh();
		} catch (err) {
			notify((err as Error).message);
		} finally {
			setSaving(false);
		}
	}

	async function remove(id: string) {
		const entry = entries.find((x) => x.type === "payment" && x.id === id);
		if (!window.confirm(`Remove the payment of ${formatINR(entry?.credit ?? 0)}? The balance goes back up.`)) return;
		setBusyId(id);
		try {
			const res = await fetch(`/api/admin/payments/${id}`, { method: "DELETE" });
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.error || "Couldn't remove the payment");
			notify("Payment removed");
			router.refresh();
		} catch (err) {
			notify((err as Error).message);
		} finally {
			setBusyId(null);
		}
	}

	return (
		<div className="space-y-6">
			<form onSubmit={record} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
				<div className="flex flex-wrap items-baseline justify-between gap-2">
					<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>Record a payment</h2>
					{balance > 0.005 && (
						<button type="button" onClick={() => setAmount(String(balance))} className="text-sm font-medium text-primary hover:underline">
							Full balance: {formatINR(balance)}
						</button>
					)}
				</div>
				<div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<label className="block">
						<span className="mb-1 block text-sm font-medium text-slate-700">Amount received</span>
						<div className="relative">
							<span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
							<input type="number" inputMode="decimal" min="0.01" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} className={`${input} pl-7`} placeholder="0.00" />
						</div>
					</label>
					<label className="block">
						<span className="mb-1 block text-sm font-medium text-slate-700">Date</span>
						<input type="date" required value={date} max={todayIndia()} onChange={(e) => setDate(e.target.value)} className={input} />
					</label>
					<label className="block">
						<span className="mb-1 block text-sm font-medium text-slate-700">Paid by</span>
						<select value={mode} onChange={(e) => setMode(e.target.value as PaymentMode)} className={input}>
							{PAYMENT_MODES.map((m) => (
								<option key={m} value={m}>
									{PAYMENT_MODE_LABEL[m]}
								</option>
							))}
						</select>
					</label>
					<label className="block">
						<span className="mb-1 block text-sm font-medium text-slate-700">
							Note <span className="font-normal text-slate-400">(optional)</span>
						</span>
						<input value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} className={input} placeholder="e.g. UPI ref 1234" />
					</label>
				</div>
				<button type="submit" disabled={saving} className="btn btn-primary mt-4 px-6 py-2.5 disabled:opacity-60">
					{saving ? "Saving…" : "Save payment"}
				</button>
			</form>

			<div>
				<h2 className="mb-3 font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>Khata</h2>
				<KhataTable entries={entries} onDeletePayment={remove} busyId={busyId} />
			</div>
		</div>
	);
}
