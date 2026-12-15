import Link from "next/link";
import type { ReactNode } from "react";
import { listProducts, getCategoryCounts } from "@/lib/db/products";
import type { PaginatedResponse, Product } from "@/lib/types";
import FilterBar from "@/components/FilterBar";
import ProductCard from "@/components/ProductCard";
import Pagination from "@/components/Pagination";
import ShopHero from "./ShopHero";
import { T } from "@/components/i18n/T";
import { categoryHi } from "@/lib/categories";

type SearchParams = {
	page?: string;
	pageSize?: string;
	search?: string;
	category?: string;
	sort?: string;
};

const SORTS = ["relevance", "price_asc", "price_desc", "newest"] as const;


/** /shop link that keeps the other filters but changes the given ones. */
function shopHref(sp: SearchParams, changes: Partial<SearchParams>) {
	const params = new URLSearchParams();
	const merged = { search: sp.search, category: sp.category, sort: sp.sort, ...changes };
	for (const [k, v] of Object.entries(merged)) if (v && !(k === "sort" && v === "relevance")) params.set(k, v);
	const qs = params.toString();
	return `/shop${qs ? `?${qs}` : ""}#products`;
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
	// In Next.js 16, searchParams is a Promise in server components. Always await before usage.
	const sp = await searchParams;
	const search = sp.search?.trim() || undefined;
	const category = sp.category?.trim() || undefined;
	const page = Math.max(1, Number(sp.page) || 1);
	const pageSize = [12, 24, 48].includes(Number(sp.pageSize)) ? Number(sp.pageSize) : 12;
	const sort = (SORTS as readonly string[]).includes(sp.sort ?? "") ? (sp.sort as (typeof SORTS)[number]) : "relevance";

	let data: PaginatedResponse<Product> = { items: [], totalCount: 0, page: 1, pageSize, totalPages: 0 };
	let categories: { name: string; count: number }[] = [];
	let loadFailed = false;
	try {
		[data, categories] = await Promise.all([listProducts({ page, pageSize, search, category, sort }), getCategoryCounts()]);
	} catch (error) {
		console.error("Error loading products:", error);
		loadFailed = true;
	}

	const filtered = Boolean(search || category);
	// Show the category as it's stored (e.g. "Pharma"), whatever case the link used.
	const categoryLabel = categories.find((c) => c.name.toLowerCase() === category?.toLowerCase())?.name ?? category;
	const otherCategories = categories.filter((c) => c.name.toLowerCase() !== category?.toLowerCase()).slice(0, 8);

	return (
		<div>
			<ShopHero search={search} />
			<div className="max-w-wrap container-px py-6 sm:py-8 md:py-10" id="products">
				<FilterBar search={search} category={category} sort={sort} categories={categories.map((c) => ({ ...c, hi: categoryHi(c.name) }))} />

				{/* Active filters */}
				{filtered && (
					<div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
						<span className="text-slate-500">
							<T en="Showing:" hi="दिखा रहे हैं:" />
						</span>
						{category && (
							<FilterChip label={`Category: ${categoryLabel}`} href={shopHref(sp, { category: undefined })}>
								<T en={`Category: ${categoryLabel}`} hi={`कैटेगरी: ${categoryHi(categoryLabel)}`} />
							</FilterChip>
						)}
						{search && <FilterChip label={`“${search}”`} href={shopHref(sp, { search: undefined })} />}
						<Link href="/shop#products" className="rounded-lg px-2 py-1 font-semibold text-primary hover:bg-primary/10">
							<T en="Clear all" hi="सब हटाएँ" />
						</Link>
					</div>
				)}

				{data.items.length === 0 ? (
					<div className="mt-6 rounded-3xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm sm:mt-8 sm:px-10 sm:py-16">
						<div className="mx-auto flex max-w-xl flex-col items-center">
							<span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-3xl sm:h-20 sm:w-20 sm:text-4xl" aria-hidden>
								{loadFailed ? "⚠️" : filtered ? "🔍" : "📦"}
							</span>
							<h2 className="mt-5 text-slate-900" style={{ fontSize: "clamp(1.25rem, 1vw + 1rem, 1.625rem)", lineHeight: 1.3 }}>
								{loadFailed ? (
									<T en="We couldn't load the catalogue" hi="कैटलॉग लोड नहीं हो पाया" />
								) : category && !search ? (
									<T en={`No products in “${categoryLabel}” yet`} hi={`“${categoryHi(categoryLabel)}” में अभी कोई उत्पाद नहीं है`} />
								) : filtered ? (
									<T en="No products match your search" hi="आपकी खोज से कोई उत्पाद नहीं मिला" />
								) : (
									<T en="The catalogue is being updated" hi="कैटलॉग अपडेट हो रहा है" />
								)}
							</h2>
							<p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
								{loadFailed ? (
									<T
										en="Something went wrong on our side. Please refresh the page in a moment, or call us and we'll help you directly."
										hi="हमारी तरफ़ से कुछ गड़बड़ हो गई। थोड़ी देर में पेज रिफ़्रेश करें, या हमें कॉल करें, हम सीधे आपकी मदद करेंगे।"
									/>
								) : filtered ? (
									<T
										en="We may still be able to supply it. Try another category or a different spelling, or ask us and we'll arrange it for you."
										hi="हो सकता है हम फिर भी इसे दे सकें। दूसरी कैटेगरी या दूसरी स्पेलिंग से खोजें, या हमसे पूछें, हम आपके लिए मँगवा देंगे।"
									/>
								) : (
									<T
										en="New products are being added. Call or WhatsApp us for today's price list."
										hi="नए उत्पाद जोड़े जा रहे हैं। आज की रेट लिस्ट के लिए हमें कॉल या WhatsApp करें।"
									/>
								)}
							</p>

							<div className="mt-6 flex w-full flex-col justify-center gap-2.5 sm:w-auto sm:flex-row">
								{filtered ? (
									<Link href="/shop#products" className="inline-flex h-11 items-center justify-center rounded-xl bg-linear-to-r from-primary to-secondary px-5 text-sm font-semibold text-white shadow-sm transition hover:shadow-md">
										<T en="View all products" hi="सभी उत्पाद देखें" />
									</Link>
								) : (
									<Link href="/shop" className="inline-flex h-11 items-center justify-center rounded-xl bg-linear-to-r from-primary to-secondary px-5 text-sm font-semibold text-white shadow-sm transition hover:shadow-md">
										<T en="Refresh" hi="रिफ़्रेश करें" />
									</Link>
								)}
								<a
									href={`https://wa.me/918789853926?text=${encodeURIComponent(`Hello, I'm looking for ${search ? `“${search}”` : category ? `${category} products` : "your price list"}.`)}`}
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
								>
									<T en="Ask on WhatsApp" hi="WhatsApp पर पूछें" />
								</a>
								<Link href="/contact" className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
									<T en="Contact us" hi="संपर्क करें" />
								</Link>
							</div>

							{!loadFailed && otherCategories.length > 0 && (
								<div className="mt-8 w-full border-t border-slate-100 pt-6">
									<p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
										<T en="Browse categories with products" hi="इन कैटेगरी में उत्पाद देखें" />
									</p>
									<div className="mt-3 flex flex-wrap justify-center gap-2">
										{otherCategories.map((c) => (
											<Link
												key={c.name}
												href={shopHref({}, { category: c.name })}
												className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:border-primary hover:text-primary"
											>
												<T en={c.name} hi={categoryHi(c.name)} /> <span className="text-slate-400">{c.count}</span>
											</Link>
										))}
									</div>
								</div>
							)}
						</div>
					</div>
				) : (
					<>
						<div className="mb-4 mt-6 flex flex-col items-start justify-between gap-1 sm:mb-6 sm:mt-8 sm:flex-row sm:items-end sm:gap-4">
							<h2 className="min-w-0 text-slate-900" style={{ fontSize: "clamp(1.125rem, 0.5vw + 1rem, 1.375rem)", lineHeight: 1.3 }}>
								{search ? (
									<T en={`Results for “${search}”`} hi={`“${search}” के नतीजे`} />
								) : categoryLabel ? (
									<T en={categoryLabel} hi={categoryHi(categoryLabel)} />
								) : (
									<T en="All products" hi="सभी उत्पाद" />
								)}
							</h2>
							<p className="whitespace-nowrap text-sm text-slate-500">
								{data.totalCount} <T en={data.totalCount === 1 ? "product" : "products"} hi="उत्पाद" />
							</p>
						</div>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
							{data.items.map((p) => (
								<ProductCard key={p.id} id={p.id} name={p.name} brand={p.brand} price={p.wholesale_price} image={p.images?.[0]} />
							))}
						</div>
					</>
				)}

				{data.totalCount > 0 && (
					<div className="mt-8 flex flex-col items-center justify-between gap-4 text-xs sm:mt-12 sm:flex-row sm:text-sm">
						<p className="text-center text-slate-500 sm:text-left">
							<T
								en={
									<>
										Showing <span className="font-semibold text-slate-900">{(data.page - 1) * data.pageSize + 1}</span>–
										<span className="font-semibold text-slate-900">{Math.min(data.page * data.pageSize, data.totalCount)}</span> of{" "}
										<span className="font-semibold text-slate-900">{data.totalCount}</span> results
									</>
								}
								hi={
									<>
										<span className="font-semibold text-slate-900">{data.totalCount}</span> में से{" "}
										<span className="font-semibold text-slate-900">{(data.page - 1) * data.pageSize + 1}</span>–
										<span className="font-semibold text-slate-900">{Math.min(data.page * data.pageSize, data.totalCount)}</span> दिखा रहे हैं
									</>
								}
							/>
						</p>
						<Pagination page={data.page} totalPages={data.totalPages} basePath="/shop" params={{ search, category, sort, pageSize }} />
					</div>
				)}
			</div>
		</div>
	);
}

/** `label` is the English text (also used for the aria-label); `children` overrides what is shown. */
function FilterChip({ label, href, children }: { label: string; href: string; children?: ReactNode }) {
	return (
		<Link
			href={href}
			className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 py-1 pl-3 pr-2 font-medium text-primary transition hover:bg-primary/15"
			aria-label={`Remove filter ${label}`}
		>
			{children ?? label}
			<span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 text-xs" aria-hidden>
				✕
			</span>
		</Link>
	);
}
