"use client";

import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

type Props = {
	search?: string;
	category?: string;
	sort?: string;
	/** Categories that actually have products, with how many. `hi` is the Hindi display name; `name` stays the value sent. */
	categories: { name: string; count: number; hi?: string }[];
};

const selectArrow =
	"appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2364748b%22 stroke-width=%222%22%3E%3Cpath d=%22M6 9l6 6 6-6%22/%3E%3C/svg%3E')] bg-size-[18px] bg-position-[right_12px_center] bg-no-repeat pr-10";
const field =
	"h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 sm:px-4 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/15 sm:text-base";

export default function FilterBar({ search, category, sort, categories }: Props) {
	const lang = useLang();
	const selectedMissing = category && !categories.some((c) => c.name.toLowerCase() === category.toLowerCase());
	// Picking a category or sort order applies it straight away.
	const submitOnChange = (e: React.ChangeEvent<HTMLSelectElement>) => e.currentTarget.form?.requestSubmit();

	return (
		<form action="/shop" className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-[1fr_220px_200px_auto]">
			<label className="relative col-span-2 lg:col-span-1">
				<span className="sr-only">
					<T en="Search" hi="खोजें" />
				</span>
				<svg className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
					<path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
				</svg>
				<input name="search" type="search" defaultValue={search} placeholder={tr(lang, "Search products, brands…", "उत्पाद, ब्रांड खोजें…")} className={`${field} pl-11 sm:pl-11`} />
			</label>
			<label>
				<span className="sr-only">
					<T en="Category" hi="कैटेगरी" />
				</span>
				<select name="category" defaultValue={category ?? ""} onChange={submitOnChange} className={`${field} cursor-pointer ${selectArrow}`}>
					<option value="">{tr(lang, "All categories", "सभी कैटेगरी")}</option>
					{categories.map((c) => (
						<option key={c.name} value={c.name}>
							{tr(lang, c.name, c.hi ?? c.name)} ({c.count})
						</option>
					))}
					{selectedMissing && <option value={category}>{category} (0)</option>}
				</select>
			</label>
			<label>
				<span className="sr-only">
					<T en="Sort by" hi="क्रम से लगाएँ" />
				</span>
				<select name="sort" defaultValue={sort ?? "relevance"} onChange={submitOnChange} className={`${field} cursor-pointer ${selectArrow}`}>
					<option value="relevance">{tr(lang, "Relevance", "सबसे सही")}</option>
					<option value="price_asc">{tr(lang, "Price: Low to High", "कीमत: कम से ज़्यादा")}</option>
					<option value="price_desc">{tr(lang, "Price: High to Low", "कीमत: ज़्यादा से कम")}</option>
					<option value="newest">{tr(lang, "Newest first", "नए पहले")}</option>
				</select>
			</label>
			<button
				type="submit"
				className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-primary to-secondary px-6 text-sm font-semibold text-white shadow-sm transition hover:shadow-md col-span-2 sm:text-base lg:col-span-1"
			>
				<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
					<path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
				</svg>
				<T en="Search" hi="खोजें" />
			</button>
		</form>
	);
}
