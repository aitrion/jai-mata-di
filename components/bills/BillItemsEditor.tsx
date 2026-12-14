"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BillLine, formatINR, lineAmount, round2 } from "@/lib/billing";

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

const GRID = "md:grid-cols-[minmax(0,1fr)_8.5rem_6.5rem_7rem_6.5rem_2.5rem]";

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
		<div className="overflow-hidden rounded-xl border border-slate-200">
			{/* Column headings (tablet & up) */}
			<div className={`hidden gap-3 bg-slate-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 md:grid ${GRID}`}>
				<span>Product</span>
				<span className="text-center">Qty</span>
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
						const overStock = !item.custom && typeof item.stock === "number" && item.qty > item.stock;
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
								className={`grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-3 px-4 py-4 transition-colors duration-700 md:items-center md:py-3 ${GRID} ${highlighted ? "bg-sky-50 shadow-[inset_4px_0_0_var(--color-primary)]" : "bg-white"}`}
							>
								{/* Product */}
								<div className="min-w-0">
									<div className="flex items-start gap-2.5">
										<span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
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
													className={`h-10 w-full rounded-lg border bg-white px-3 text-base font-semibold text-slate-900 focus:outline-none focus:ring-4 focus:ring-primary/15 ${nameInvalid ? "border-red-400" : "border-slate-300 focus:border-primary"}`}
												/>
											) : (
												<p className="truncate font-semibold text-slate-900" title={item.productName}>
													{item.productName}
												</p>
											)}
											<div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
												{item.custom ? (
													<label className="flex items-center gap-1.5">
														HSN
														<input
															value={item.hsnCode === "N/A" ? "" : item.hsnCode}
															onChange={(e) => onChange(item.key, { hsnCode: e.target.value })}
															placeholder="optional"
															className="h-7 w-24 rounded-md border border-slate-300 px-2 text-xs text-slate-800 focus:border-primary focus:outline-none"
														/>
													</label>
												) : (
													<span>HSN {item.hsnCode || "N/A"}</span>
												)}
												{overStock && (
													<span className="rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700">Only {item.stock} in stock</span>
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
									className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 md:order-last"
								>
									<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
										<path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
									</svg>
								</button>

								{/* Qty / MRP / rate / amount: two rows of two on phones, table cells on larger screens */}
								<div className="col-span-2 grid grid-cols-2 items-end gap-3 md:contents">
									<div>
										<span className="mb-1 block text-xs font-medium text-slate-500 md:hidden">Qty</span>
										<div className={`flex h-11 items-stretch overflow-hidden rounded-xl border bg-white ${qtyInvalid ? "border-red-400" : "border-slate-300"} focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15`}>
											<button
												type="button"
												onClick={() => onChange(item.key, { qty: Math.max(1, (item.qty || 0) - 1) })}
												className="w-9 shrink-0 text-lg font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40"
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
												className="w-full min-w-0 border-x border-slate-200 text-center text-base font-semibold text-slate-900 focus:outline-none"
											/>
											<button
												type="button"
												onClick={() => onChange(item.key, { qty: (item.qty || 0) + 1 })}
												className="w-9 shrink-0 text-lg font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
												aria-label="Increase quantity"
											>
												+
											</button>
										</div>
									</div>

									<div>
										<span className="mb-1 block text-xs font-medium text-slate-500 md:hidden">MRP</span>
										<div className="relative">
											<span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">₹</span>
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
												className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-7 pr-2 text-base text-slate-600 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
											/>
										</div>
									</div>

									<div>
										<span className="mb-1 block text-xs font-medium text-slate-500 md:hidden">Rate</span>
										<div className="relative">
											<span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">₹</span>
											<input
												type="number"
												inputMode="decimal"
												min={0}
												step="0.01"
												value={Number.isFinite(item.rate) ? item.rate : ""}
												onChange={(e) => onChange(item.key, { rate: e.target.value === "" ? 0 : round2(Math.max(0, Number(e.target.value) || 0)) })}
												aria-label={`Rate for ${item.productName || "item"}`}
												className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-7 pr-2 text-base text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
											/>
										</div>
									</div>

									<div className="text-right">
										<span className="mb-1 block text-xs font-medium text-slate-500 md:hidden">Amount</span>
										<p className="flex h-11 items-center justify-end font-semibold tabular-nums text-slate-900">{formatINR(lineAmount(item.qty, item.rate))}</p>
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
