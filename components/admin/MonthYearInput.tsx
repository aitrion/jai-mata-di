"use client";

import { useState } from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Props = {
	/** "YYYY-MM", or "" when not set. */
	value: string;
	onChange: (value: string) => void;
	/** Years offered, counted from this year: e.g. { from: -10, to: 0 } for a manufacturing date. */
	years: { from: number; to: number };
	id?: string;
	label: string;
	invalid?: boolean;
};

/**
 * Month and year only (MM / YYYY), as printed on medicine strips. Two dropdowns instead of
 * <input type="month">, which Safari and Firefox on a computer show as a plain text box.
 * Gives "YYYY-MM" once both are picked, "" otherwise.
 */
export default function MonthYearInput({ value, onChange, years, id, label, invalid }: Props) {
	const [mm, setMm] = useState(/^\d{4}-\d{2}/.test(value) ? value.slice(5, 7) : "");
	const [yyyy, setYyyy] = useState(/^\d{4}-\d{2}/.test(value) ? value.slice(0, 4) : "");

	const thisYear = new Date().getFullYear();
	const yearList: string[] = [];
	for (let y = thisYear + years.to; y >= thisYear + years.from; y--) yearList.push(String(y));
	// A saved year outside the usual range still shows.
	if (yyyy && !yearList.includes(yyyy)) yearList.push(yyyy);

	function update(nextMm: string, nextYyyy: string) {
		setMm(nextMm);
		setYyyy(nextYyyy);
		onChange(nextMm && nextYyyy ? `${nextYyyy}-${nextMm}` : "");
	}

	const cls = `w-full rounded-lg border-2 bg-white px-3 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring ${invalid ? "border-red-400" : "border-border-light"}`;

	return (
		<div className="flex items-center gap-2">
			<select id={id} aria-label={`${label}: month`} value={mm} onChange={(e) => update(e.target.value, yyyy)} className={cls}>
				<option value="">MM</option>
				{MONTHS.map((name, i) => {
					const v = String(i + 1).padStart(2, "0");
					return (
						<option key={v} value={v}>
							{v} ({name})
						</option>
					);
				})}
			</select>
			<span className="text-muted" aria-hidden>
				/
			</span>
			<select aria-label={`${label}: year`} value={yyyy} onChange={(e) => update(mm, e.target.value)} className={cls}>
				<option value="">YYYY</option>
				{yearList.map((y) => (
					<option key={y} value={y}>
						{y}
					</option>
				))}
			</select>
		</div>
	);
}
