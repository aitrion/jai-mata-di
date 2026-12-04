"use client";

import { useState } from "react";
import { Discount, DiscountType, formatINR, round2 } from "@/lib/billing";

type Props = {
	discount: Discount;
	/** Bill total before discount (subtotal + GST). */
	grossTotal: number;
	/** Rupees actually taken off (already capped at the bill total). */
	discountAmount: number;
	onChange: (discount: Discount) => void;
};

const PERCENT_PRESETS = [2, 5, 10];

export default function DiscountEditor({ discount, grossTotal, discountAmount, onChange }: Props) {
	const [open, setOpen] = useState(false);
	const active = open || discount.value > 0;

	if (!active) {
		return (
			<button
				type="button"
				onClick={() => setOpen(true)}
				className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 text-sm font-semibold text-slate-600 transition hover:border-primary hover:bg-primary/5 hover:text-primary"
			>
				<TagIcon /> Add discount
			</button>
		);
	}

	const setType = (type: DiscountType) => onChange({ ...discount, type });
	const setValue = (value: number) => onChange({ ...discount, value: Number.isFinite(value) && value > 0 ? value : 0 });
	const paise = round2(grossTotal - Math.floor(grossTotal));
	const tooBig = discount.type === "amount" ? discount.value > grossTotal && grossTotal > 0 : discount.value > 100;

	return (
		<div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
			<div className="mb-2.5 flex items-center justify-between">
				<p className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
					<TagIcon /> Discount
				</p>
				<button
					type="button"
					onClick={() => {
						onChange({ ...discount, value: 0 });
						setOpen(false);
					}}
					className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-white hover:text-red-600"
				>
					Remove
				</button>
			</div>

			<div className="flex gap-2">
				{/* ₹ / % switch */}
				<div className="flex h-11 shrink-0 rounded-xl border border-slate-300 bg-white p-1" role="group" aria-label="Discount type">
					{(["amount", "percent"] as const).map((t) => (
						<button
							key={t}
							type="button"
							aria-pressed={discount.type === t}
							onClick={() => setType(t)}
							className={`w-10 rounded-lg text-sm font-bold transition ${discount.type === t ? "bg-primary text-white shadow-sm" : "text-slate-500 hover:text-slate-900"}`}
						>
							{t === "amount" ? "₹" : "%"}
						</button>
					))}
				</div>
				<label className="relative min-w-0 flex-1">
					<span className="sr-only">Discount {discount.type === "amount" ? "in rupees" : "in percent"}</span>
					<input
						type="number"
						inputMode="decimal"
						min={0}
						step={discount.type === "amount" ? "1" : "0.5"}
						autoFocus={open && discount.value === 0}
						value={discount.value || ""}
						onChange={(e) => setValue(Number(e.target.value))}
						placeholder={discount.type === "amount" ? "e.g. 10" : "e.g. 5"}
						className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-3.5 pr-20 text-base font-semibold text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
					/>
					{discountAmount > 0 && (
						<span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold tabular-nums text-emerald-700">
							−{formatINR(discountAmount)}
						</span>
					)}
				</label>
			</div>

			{/* Quick picks */}
			<div className="mt-2.5 flex flex-wrap gap-2">
				{PERCENT_PRESETS.map((p) => (
					<Chip key={p} active={discount.type === "percent" && discount.value === p} onClick={() => onChange({ type: "percent", value: p })}>
						{p}% off
					</Chip>
				))}
				{paise > 0 && (
					<Chip active={discount.type === "amount" && discount.value === paise} onClick={() => onChange({ type: "amount", value: paise })}>
						Round off −{formatINR(paise)}
					</Chip>
				)}
			</div>

			{tooBig && <p className="mt-2 text-xs font-medium text-amber-700">Discount can&apos;t be more than the bill total, so it&apos;s capped at {formatINR(grossTotal)}.</p>}
		</div>
	);
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
	return (
		<button
			type="button"
			onClick={onClick}
			aria-pressed={active}
			className={`h-8 rounded-lg border px-2.5 text-xs font-semibold transition ${
				active ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 bg-white text-slate-600 hover:border-emerald-500 hover:text-emerald-700"
			}`}
		>
			{children}
		</button>
	);
}

function TagIcon() {
	return (
		<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
			<path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5a1.99 1.99 0 011.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
		</svg>
	);
}
