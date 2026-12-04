"use client";

import { useState } from "react";
import { MAIN_CATEGORIES, THERAPY_CATEGORIES, canonicalCategory } from "@/lib/categories";

type Props = {
	/** Comma-separated categories (the product form's existing format). */
	value: string;
	onChange: (value: string) => void;
};

const split = (v: string) => v.split(",").map((s) => s.trim()).filter(Boolean);

/** Tap-to-select chips for the standard categories, plus a box for extra ones. */
export default function CategoryPicker({ value, onChange }: Props) {
	const selected = split(value);
	const has = (name: string) => selected.some((s) => s.toLowerCase() === name.toLowerCase());
	const [extra, setExtra] = useState("");

	const set = (list: string[]) => onChange([...new Map(list.map((c) => [c.toLowerCase(), c])).values()].join(", "));
	const toggle = (name: string) => set(has(name) ? selected.filter((s) => s.toLowerCase() !== name.toLowerCase()) : [...selected, name]);
	const addExtra = () => {
		const names = split(extra).map(canonicalCategory);
		if (names.length) set([...selected, ...names]);
		setExtra("");
	};
	const custom = selected.filter((s) => ![...MAIN_CATEGORIES.map((c) => c.name), ...THERAPY_CATEGORIES].some((c) => c.toLowerCase() === s.toLowerCase()));

	return (
		<div className="space-y-3">
			<div>
				<p className="mb-1.5 text-xs font-medium text-slate-500">Main group (shown on the home page)</p>
				<div className="flex flex-wrap gap-2">
					{MAIN_CATEGORIES.map((c) => (
						<Chip key={c.name} active={has(c.name)} onClick={() => toggle(c.name)}>
							<span aria-hidden>{c.icon}</span> {c.name}
						</Chip>
					))}
				</div>
			</div>
			<div>
				<p className="mb-1.5 text-xs font-medium text-slate-500">Therapy area (optional)</p>
				<div className="flex flex-wrap gap-2">
					{THERAPY_CATEGORIES.map((c) => (
						<Chip key={c} active={has(c)} onClick={() => toggle(c)}>
							{c}
						</Chip>
					))}
				</div>
			</div>
			{custom.length > 0 && (
				<div className="flex flex-wrap gap-2">
					{custom.map((c) => (
						<Chip key={c} active onClick={() => toggle(c)}>
							{c} <span aria-hidden>✕</span>
						</Chip>
					))}
				</div>
			)}
			<div className="flex gap-2">
				<input
					type="text"
					value={extra}
					onChange={(e) => setExtra(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter") {
							e.preventDefault();
							addExtra();
						}
					}}
					placeholder="Other category (optional)"
					className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
				/>
				<button type="button" onClick={addExtra} disabled={!extra.trim()} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">
					Add
				</button>
			</div>
			{selected.length === 0 && <p className="text-xs text-amber-700">Pick at least one group so customers can find this product from the home page and shop filter.</p>}
		</div>
	);
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
	return (
		<button
			type="button"
			aria-pressed={active}
			onClick={onClick}
			className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition sm:text-sm ${
				active ? "border-primary bg-primary text-white shadow-sm" : "border-slate-300 bg-white text-slate-700 hover:border-primary hover:text-primary"
			}`}
		>
			{children}
		</button>
	);
}
