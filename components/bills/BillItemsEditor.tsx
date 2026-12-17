"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BillLine, expiryLabel, formatINR, lineAmount, lineUnits, parseExpiryInput, round2 } from "@/lib/billing";

export type DraftItem = BillLine & {
	key: string;
	/** Stock at the time the product was added (catalogue items only). */
	stock?: number;
	/** True for items typed in by hand rather than picked from the catalogue. */
	custom?: boolean;
};

type Props = {
	items: DraftItem[];
	showErrors: boolean;
	/** Row to flash (just added or its quantity just went up). */
	highlightKey?: string | null;
	onChange: (key: string, patch: Partial<DraftItem>) => void;
	onRemove: (key: string) => void;
};

/**
 * Table layout once the editor itself (not the screen) is wide enough for every column and a
 * readable product name; narrower than that (phones, or a narrow card), each item stacks.
 * A container query, because the editor sits in a card beside the bill summary.
 * Classes are written out in full: Tailwind only finds class names that appear literally.
 */
const GRID = "@min-[42rem]:grid-cols-[minmax(8.5rem,1fr)_6rem_3.5rem_4.75rem_5.25rem_5.5rem_2rem]";

export default function BillItemsEditor({ items, showErrors, highlightKey, onChange, onRemove }: Props) {
	if (items.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-6 py-10 text-center">
				<div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary shadow-sm">
					<svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
						<path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
					</svg>
				</div>
				<p className="font-semibold text-slate-800">No items yet</p>
				<p className="mt-1 max-w-[20rem] text-sm text-slate-500">Search for a product above and tap it to add. Adding the same product again increases its quantity.</p>
			</div>
		);
	}

	return (
		<div className="@container overflow-hidden rounded-xl border border-slate-200">
			{/* Column headings (wide editor only) */}
			<div className={`hidden gap-x-2 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500 @min-[42rem]:grid ${GRID}`}>
				<span>Product</span>
				<span className="text-center">Qty</span>
				<span className="text-center">Free</span>
				<span>MRP</span>
				<span>Rate</span>
				<span className="text-right">Amount</span>
				<span className="sr-only">Remove</span>
			</div>

			<ul className="divide-y divide-slate-100">
				<AnimatePresence initial={false}>
					{items.map((item, index) => {
						const qtyInvalid = showErrors && !(item.qty > 0);
						const nameInvalid = showErrors && !item.productName.trim();
						const overStock = !item.custom && typeof item.stock === "number" && lineUnits(item) > item.stock;
						const highlighted = item.key === highlightKey;
						return (
							<motion.li
								key={item.key}
								data-item-key={item.key}
								layout
								initial={{ opacity: 0, y: -6 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, x: -24 }}
								transition={{ duration: 0.18 }}
								className={`grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-2 px-3 py-3 transition-colors duration-700 @min-[42rem]:items-center @min-[42rem]:py-2 ${GRID} ${highlighted ? "bg-sky-50 shadow-[inset_4px_0_0_var(--color-primary)]" : "bg-white"}`}
							>
								{/* Product */}
								<div className="min-w-0">
									<div className="flex items-start gap-1.5">
										<span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">
											{index + 1}
										</span>
										<div className="min-w-0 flex-1">
											{item.custom ? (
												<input
													value={item.productName}
													onChange={(e) => onChange(item.key, { productName: e.target.value })}
													placeholder="Item name"
													autoFocus={highlighted && !item.productName}
													aria-label={`Item ${index + 1} name`}
													aria-invalid={nameInvalid}
													className={`h-9 w-full rounded-lg border bg-white px-2 text-base font-semibold @min-[42rem]:h-8 @min-[42rem]:text-sm text-slate-900 focus:outline-none focus:ring-4 focus:ring-primary/15 ${nameInvalid ? "border-red-400" : "border-slate-300 focus:border-primary"}`}
												/>
											) : (
												<p className="truncate text-sm font-semibold leading-5 text-slate-900" title={item.productName}>
													{item.productName}
												</p>
											)}
											<div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
												<div className="flex w-full min-w-0 max-w-56 gap-1.5 @min-[42rem]:max-w-48">
													<input
														value={item.batchNo ?? ""}
														onChange={(e) => onChange(item.key, { batchNo: e.target.value.toUpperCase() })}
														placeholder="Batch no."
														maxLength={40}
														aria-label={`Batch number for ${item.productName || "item"}`}
														className={`${SMALL_BOX} min-w-0 flex-1 border-slate-300`}
													/>
													<ExpiryInput value={item.expiry} onChange={(expiry) => onChange(item.key, { expiry })} label={`Expiry for ${item.productName || "item"}`} />
												</div>
												{overStock && (
													<span className="whitespace-nowrap rounded-full bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-700">Only {item.stock} in stock</span>
												)}
											</div>
										</div>
									</div>
								</div>

								{/* Remove: top-right on phones, last column on larger screens */}
								<button
									type="button"
									onClick={() => onRemove(item.key)}
									aria-label={`Remove ${item.productName || "item"}`}
									className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 @min-[42rem]:order-last @min-[42rem]:h-8 @min-[42rem]:w-8"
								>
									<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
										<path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
									</svg>
								</button>

								{/* Stacked: qty / free / MRP, then rate / amount. Wide editor: table cells. */}
								<div className="col-span-2 grid grid-cols-[4fr_3fr_3fr] items-end gap-2 @min-[42rem]:contents">
									<div>
										<span className="mb-0.5 block text-[11px] font-medium text-slate-500 @min-[42rem]:hidden">Qty</span>
										<div className={`flex h-10 items-stretch overflow-hidden rounded-lg border bg-white @min-[42rem]:h-9 ${qtyInvalid ? "border-red-400" : "border-slate-300"} focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15`}>
											<button
												type="button"
												onClick={() => onChange(item.key, { qty: Math.max(1, (item.qty || 0) - 1) })}
												className="w-7 shrink-0 text-base font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40"
												disabled={item.qty <= 1}
												aria-label="Decrease quantity"
											>
												−
											</button>
											<input
												inputMode="numeric"
												value={item.qty === 0 ? "" : item.qty}
												onChange={(e) => {
													const n = Number(e.target.value.replace(/[^\d]/g, ""));
													onChange(item.key, { qty: Number.isFinite(n) ? n : 0 });
												}}
												onBlur={() => item.qty < 1 && onChange(item.key, { qty: 1 })}
												aria-label={`Quantity for ${item.productName || "item"}`}
												aria-invalid={qtyInvalid}
												className="w-full min-w-0 border-x border-slate-200 text-center text-base font-semibold text-slate-900 focus:outline-none @min-[42rem]:text-sm"
											/>
											<button
												type="button"
												onClick={() => onChange(item.key, { qty: (item.qty || 0) + 1 })}
												className="w-7 shrink-0 text-base font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
												aria-label="Increase quantity"
											>
												+
											</button>
										</div>
									</div>

									<div>
										<span className="mb-0.5 block text-[11px] font-medium text-slate-500 @min-[42rem]:hidden">Free</span>
										<input
											inputMode="numeric"
											value={item.free ? item.free : ""}
											onChange={(e) => {
												const n = Number(e.target.value.replace(/[^\d]/g, ""));
												onChange(item.key, { free: Number.isFinite(n) && n > 0 ? n : undefined });
											}}
											placeholder="0"
											aria-label={`Free quantity for ${item.productName || "item"}`}
											className="h-10 w-full rounded-lg border border-slate-300 bg-white px-1 text-center text-base font-semibold text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 @min-[42rem]:h-9 @min-[42rem]:text-sm"
										/>
									</div>

									<div>
										<span className="mb-0.5 block text-[11px] font-medium text-slate-500 @min-[42rem]:hidden">MRP</span>
										<div className="relative">
											<span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">₹</span>
											<input
												type="number"
												inputMode="decimal"
												min={0}
												step="0.01"
												value={Number(item.mrp) > 0 ? Number(item.mrp) : ""}
												onChange={(e) => {
													const n = round2(Math.max(0, Number(e.target.value) || 0));
													onChange(item.key, { mrp: n > 0 ? n : undefined });
												}}
												placeholder="—"
												aria-label={`MRP for ${item.productName || "item"}`}
												className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-5 pr-1 text-base text-slate-600 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 @min-[42rem]:h-9 @min-[42rem]:text-sm"
											/>
										</div>
									</div>

									<div>
										<span className="mb-0.5 block text-[11px] font-medium text-slate-500 @min-[42rem]:hidden">Rate</span>
										<div className="relative">
											<span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">₹</span>
											<input
												type="number"
												inputMode="decimal"
												min={0}
												step="0.01"
												value={Number.isFinite(item.rate) ? item.rate : ""}
												onChange={(e) => onChange(item.key, { rate: e.target.value === "" ? 0 : round2(Math.max(0, Number(e.target.value) || 0)) })}
												aria-label={`Rate for ${item.productName || "item"}`}
												className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-5 pr-1 text-base text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 @min-[42rem]:h-9 @min-[42rem]:text-sm"
											/>
										</div>
									</div>

									<div className="col-span-2 text-right @min-[42rem]:col-span-1">
										<span className="mb-0.5 block text-[11px] font-medium text-slate-500 @min-[42rem]:hidden">Amount</span>
										<p className="flex h-10 items-center justify-end text-base font-semibold tabular-nums text-slate-900 @min-[42rem]:h-9 @min-[42rem]:text-sm">{formatINR(lineAmount(item.qty, item.rate))}</p>
									</div>
								</div>
							</motion.li>
						);
					})}
				</AnimatePresence>
			</ul>
		</div>
	);
}

/** The small boxes under the product name (batch, expiry). */
const SMALL_BOX =
	"h-8 rounded-md border px-2 font-mono text-base text-slate-800 placeholder:font-sans focus:border-primary focus:outline-none @min-[42rem]:h-6 @min-[42rem]:px-1.5 @min-[42rem]:text-[11px]";

/**
 * Expiry as MM/YY. Typing "0927", "09/27" or "09/2027" gives "2027-09"; the slash is added as
 * you type. A half-typed date stays in the box (the item keeps no expiry until it is complete).
 */
function ExpiryInput({ value, onChange, label }: { value?: string; onChange: (value: string | undefined) => void; label: string }) {
	const [text, setText] = useState(() => expiryLabel(value));
	const [shown, setShown] = useState(value);
	// The expiry was changed from outside (e.g. a draft was restored): show it, unless it's what is being typed.
	if (value !== shown) {
		setShown(value);
		if (parseExpiryInput(text) !== (value ?? "")) setText(expiryLabel(value));
	}
	const typed = text.replace(/\D/g, "");
	const invalid = typed.length > 0 && !parseExpiryInput(text);
	return (
		<input
			value={text}
			onChange={(e) => {
				const d = e.target.value.replace(/\D/g, "").slice(0, 6);
				const next = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
				setText(next);
				onChange(parseExpiryInput(next) || undefined);
			}}
			onBlur={() => invalid && setText(expiryLabel(value))}
			inputMode="numeric"
			placeholder="Exp MM/YY"
			aria-label={label}
			aria-invalid={invalid}
			title="Expiry month and year, e.g. 09/27"
			className={`${SMALL_BOX} w-24 shrink-0 text-center @min-[42rem]:w-[4.5rem] ${invalid ? "border-amber-400" : "border-slate-300"}`}
		/>
	);
}
