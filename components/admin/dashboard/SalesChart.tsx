"use client";

import { useState } from "react";
import type { DashboardData } from "@/lib/db/dashboard";
import { formatRupees, plural } from "./format";

type Props = { daily: DashboardData["daily"]; today: string };

const RANGES = [7, 14, 30] as const;
type Range = (typeof RANGES)[number];

const dayLabel = (key: string, opts: Intl.DateTimeFormatOptions) =>
	new Intl.DateTimeFormat("en-IN", { ...opts, timeZone: "UTC" }).format(new Date(`${key}T00:00:00Z`));

/** Bar chart of sales per day. Pure CSS (no chart library), grows to fill its card. */
export default function SalesChart({ daily, today }: Props) {
	const [range, setRange] = useState<Range>(14);
	const days = daily.slice(-range);
	const max = Math.max(...days.map((d) => d.amount), 0);
	const total = days.reduce((s, d) => s + d.amount, 0);
	const count = days.reduce((s, d) => s + d.count, 0);
	const avg = total / days.length;
	const last = days.length - 1;

	// Which x-axis labels to print: all for a week, alternate days for 14 (phones), every 5th for 30.
	const showLabel = (i: number, phone: boolean) => {
		if (i === last) return true;
		if (range === 7) return true;
		if (range === 14) return phone ? (last - i) % 2 === 0 : true;
		return (last - i) % (phone ? 7 : 5) === 0;
	};

	return (
		<div className="flex h-full flex-col">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div>
					<h2 className="text-slate-900" style={{ fontSize: "1rem", lineHeight: 1.4 }}>
						Sales overview
					</h2>
					<p className="text-xs text-slate-500 sm:text-sm">Bills + online orders, per day</p>
				</div>
				<div className="flex rounded-xl bg-slate-100 p-1" role="group" aria-label="Chart range">
					{RANGES.map((r) => (
						<button
							key={r}
							type="button"
							aria-pressed={range === r}
							onClick={() => setRange(r)}
							className={`h-8 rounded-lg px-3 text-xs font-semibold transition ${range === r ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
						>
							{r}D
						</button>
					))}
				</div>
			</div>

			<div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-1">
				<div>
					<p className="text-2xl font-bold tabular-nums tracking-tight text-slate-900 sm:text-3xl">{formatRupees(total)}</p>
					<p className="text-xs text-slate-500">
						{plural(count, "sale")} in the last {range} days
					</p>
				</div>
				<div className="pb-0.5">
					<p className="text-sm font-semibold tabular-nums text-slate-700">{formatRupees(avg)}</p>
					<p className="text-xs text-slate-500">average per day</p>
				</div>
			</div>

			{/* Plot */}
			<div className="relative mt-5 flex min-h-[11rem] flex-1 flex-col sm:min-h-[13rem]">
				<div className="relative flex-1">
					{/* guide lines */}
					<div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden>
						<div className="border-t border-dashed border-slate-200">
							{max > 0 && <span className="relative -top-2 bg-white pr-1.5 text-[10px] font-medium tabular-nums text-slate-400">{formatRupees(max)}</span>}
						</div>
						<div className="border-t border-dashed border-slate-100" />
						<div className="border-t border-dashed border-slate-100" />
						<div className="border-t border-slate-200" />
					</div>

					{/* average line */}
					{max > 0 && avg > 0 && (
						<div className="pointer-events-none absolute inset-x-0 z-[1] border-t-2 border-dotted border-secondary/60" style={{ bottom: `${(avg / max) * 100}%` }} aria-hidden>
							<span className="absolute -top-2.5 right-0 rounded bg-secondary px-1.5 text-[10px] font-semibold leading-4 text-white">avg</span>
						</div>
					)}

					<ol key={range} className={`absolute inset-0 flex items-end ${range === 30 ? "gap-[3px] sm:gap-1" : "gap-1.5 sm:gap-2.5"}`} aria-label="Sales per day">
						{days.map((d, i) => {
							const isToday = d.date === today;
							const pct = max > 0 ? (d.amount / max) * 100 : 0;
							const align = i < 3 ? "left-0" : i > last - 3 ? "right-0" : "left-1/2 -translate-x-1/2";
							const label = `${dayLabel(d.date, { weekday: "short", day: "numeric", month: "short" })}: ${formatRupees(d.amount)}, ${plural(d.count, "sale")}`;
							return (
								<li key={d.date} tabIndex={0} aria-label={label} className="group relative flex h-full flex-1 cursor-default items-end outline-none">
									<div className="absolute inset-x-0 bottom-0 top-0 rounded-md transition group-hover:bg-slate-100/70 group-focus-visible:bg-slate-100/70" />
									<div
										className={`dash-bar relative w-full rounded-t-md transition-colors ${
											d.amount > 0
												? isToday
													? "bg-gradient-to-t from-primary to-secondary shadow-[0_-4px_12px_-2px_rgba(14,158,196,0.45)]"
													: "bg-gradient-to-t from-primary/45 to-secondary/35 group-hover:from-primary/75 group-hover:to-secondary/60"
												: "bg-slate-200"
										}`}
										style={{ height: d.amount > 0 ? `max(${pct}%, 6px)` : "3px", animationDelay: `${i * (range === 30 ? 12 : 25)}ms` }}
									/>
									<div
										className={`pointer-events-none absolute bottom-full z-10 mb-2 hidden whitespace-nowrap rounded-xl bg-slate-900 px-3 py-2 text-xs text-white shadow-xl group-hover:block group-focus-visible:block ${align}`}
									>
										<p className="font-semibold">{formatRupees(d.amount, true)}</p>
										<p className="text-slate-300">
											{dayLabel(d.date, { weekday: "short", day: "numeric", month: "short" })} · {plural(d.count, "sale")}
										</p>
									</div>
								</li>
							);
						})}
					</ol>
				</div>

				{/* x-axis */}
				<div className={`mt-2 flex ${range === 30 ? "gap-[3px] sm:gap-1" : "gap-1.5 sm:gap-2.5"}`} aria-hidden>
					{days.map((d, i) => {
						const isToday = d.date === today;
						return (
							<div
								key={d.date}
								className={`flex min-w-0 flex-1 whitespace-nowrap text-[10px] ${i === last ? "justify-end" : i === 0 ? "justify-start" : "justify-center"} leading-tight sm:text-[11px] ${isToday ? "font-bold text-primary" : "text-slate-400"} ${
									showLabel(i, true) ? "" : "max-sm:invisible"
								} ${showLabel(i, false) ? "" : "sm:invisible"}`}
							>
								{isToday ? "Today" : range === 7 ? dayLabel(d.date, { weekday: "short" }) : dayLabel(d.date, { day: "numeric", month: range === 30 ? "short" : undefined })}
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}
