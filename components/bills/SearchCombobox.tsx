"use client";

import { ReactNode, useEffect, useId, useRef, useState } from "react";

type Props<T> = {
	/** Loads results for the typed query ("" = default suggestions). */
	fetchItems: (query: string, signal: AbortSignal) => Promise<T[]>;
	getKey: (item: T) => string;
	renderItem: (item: T, active: boolean) => ReactNode;
	onSelect: (item: T) => void;
	placeholder: string;
	label: string;
	icon?: ReactNode;
	emptyText?: string;
	/** Extra row at the bottom of the list (e.g. "Add custom item"). */
	footer?: (query: string, close: () => void) => ReactNode;
	/** Keep focus in the box after picking, for fast repeated entry. */
	keepFocusOnSelect?: boolean;
	inputRef?: React.RefObject<HTMLInputElement | null>;
	/** Rendered to the right of the input (e.g. an "Add" button); the result list spans both. */
	trailing?: ReactNode;
};

export default function SearchCombobox<T>({
	fetchItems,
	getKey,
	renderItem,
	onSelect,
	placeholder,
	label,
	icon,
	emptyText = "No matches",
	footer,
	keepFocusOnSelect = false,
	inputRef,
	trailing,
}: Props<T>) {
	const listId = useId();
	const ownRef = useRef<HTMLInputElement>(null);
	const ref = inputRef ?? ownRef;
	const wrapRef = useRef<HTMLDivElement>(null);

	const [query, setQuery] = useState("");
	const [open, setOpen] = useState(false);
	const [items, setItems] = useState<T[]>([]);
	const [loading, setLoading] = useState(false);
	const [failed, setFailed] = useState(false);
	const [active, setActive] = useState(0);

	// Debounced search while the list is open.
	useEffect(() => {
		if (!open) return;
		const ctrl = new AbortController();
		const t = setTimeout(async () => {
			setLoading(true);
			setFailed(false);
			try {
				const res = await fetchItems(query.trim(), ctrl.signal);
				setItems(res);
				setActive(0);
			} catch (e) {
				if ((e as Error).name !== "AbortError") setFailed(true);
			} finally {
				if (!ctrl.signal.aborted) setLoading(false);
			}
		}, 220);
		return () => {
			clearTimeout(t);
			ctrl.abort();
		};
	}, [query, open, fetchItems]);

	// Close when clicking outside.
	useEffect(() => {
		if (!open) return;
		const onDown = (e: PointerEvent) => {
			if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
		};
		document.addEventListener("pointerdown", onDown);
		return () => document.removeEventListener("pointerdown", onDown);
	}, [open]);

	const close = () => setOpen(false);

	const pick = (item: T) => {
		onSelect(item);
		setQuery("");
		if (keepFocusOnSelect) {
			ref.current?.focus();
		} else {
			setOpen(false);
			ref.current?.blur();
		}
	};

	const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "ArrowDown") {
			e.preventDefault();
			setOpen(true);
			setActive((a) => Math.min(a + 1, Math.max(items.length - 1, 0)));
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			setActive((a) => Math.max(a - 1, 0));
		} else if (e.key === "Enter") {
			if (open && items[active]) {
				e.preventDefault();
				pick(items[active]);
			}
		} else if (e.key === "Escape") {
			setOpen(false);
		}
	};

	return (
		<div ref={wrapRef} className="relative">
			<label className="sr-only" htmlFor={`${listId}-input`}>
				{label}
			</label>
			<div className="flex items-start gap-2 sm:gap-3">
			<div className="relative min-w-0 flex-1">
				<span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
					{icon ?? (
						<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
							<path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
						</svg>
					)}
				</span>
				<input
					id={`${listId}-input`}
					ref={ref}
					type="search"
					autoComplete="off"
					role="combobox"
					aria-expanded={open}
					aria-controls={listId}
					aria-autocomplete="list"
					aria-activedescendant={open && items[active] ? `${listId}-${active}` : undefined}
					value={query}
					placeholder={placeholder}
					onChange={(e) => {
						setQuery(e.target.value);
						setOpen(true);
						setLoading(true); // a new search starts after the short typing pause
					}}
					onFocus={() => {
						if (!open) setLoading(true);
						setOpen(true);
					}}
					onBlur={() => setOpen(false)}
					onKeyDown={onKeyDown}
					className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-10 text-base text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
				/>
				{loading && (
					<span className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-slate-300 border-t-primary" aria-hidden />
				)}
			</div>
			{trailing}
			</div>

			{open && (
				<div className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
					<ul id={listId} role="listbox" aria-label={label} className="max-h-[min(22rem,55vh)] overflow-y-auto overscroll-contain py-1">
						{failed ? (
							<li className="px-4 py-6 text-center text-sm text-red-600">Couldn&apos;t load results. Check your connection.</li>
						) : items.length === 0 ? (
							// Same size while searching as when nothing is found, so the footer buttons
							// below don't jump down when a slow answer arrives (a tap could miss them).
							<li className="px-4 py-6 text-center text-sm text-slate-500" aria-live="polite">
								{loading ? "Searching…" : emptyText}
							</li>
						) : (
							items.map((item, i) => (
								<li
									key={getKey(item)}
									id={`${listId}-${i}`}
									role="option"
									aria-selected={i === active}
									onPointerDown={(e) => e.preventDefault()}
									onClick={() => pick(item)}
									onMouseEnter={() => setActive(i)}
									className={`cursor-pointer px-3 py-2.5 transition-colors ${i === active ? "bg-primary/10" : ""}`}
								>
									{renderItem(item, i === active)}
								</li>
							))
						)}
					</ul>
					{/* A footer action (add new / add to bill only) uses up the typed text, so clear it too.
					    Shown only once the search for the typed text has finished: while it runs, the list
					    above can still grow or shrink (old suggestions → new results), which would move these
					    buttons out from under a tap. */}
					{footer && !loading && <div className="border-t border-slate-100 bg-slate-50/70">{footer(query.trim(), () => { setQuery(""); close(); })}</div>}
				</div>
			)}
		</div>
	);
}
