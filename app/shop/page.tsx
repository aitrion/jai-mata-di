import Link from "next/link";
import { listProducts } from "@/lib/db/products";
import FilterBar from "@/components/FilterBar";
import ProductCard from "@/components/ProductCard";
import Pagination from "@/components/Pagination";
import ShopHero from "./ShopHero";

type SearchParams = {
	page?: string;
	pageSize?: string;
	search?: string;
	category?: string;
	sort?: string;
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
	// In Next.js 16, searchParams is a Promise in server components. Always await before usage.
	const sp = await searchParams;
	const page = Number(sp.page || "1");
	const pageSize = Number(sp.pageSize || "12");
	
	let data;
	try {
		data = await listProducts({
			page,
			pageSize: [12, 24, 48].includes(pageSize) ? pageSize : 12,
			search: sp.search || undefined,
			category: sp.category || undefined,
			sort: (sp.sort as any) || "relevance",
		});
	} catch (error) {
		console.error("Error loading products:", error);
		// Return empty data structure on error
		data = {
			items: [],
			totalCount: 0,
			page: 1,
			pageSize: 12,
			totalPages: 0,
		};
	}

	return (
		<div>
			<ShopHero search={sp.search} />
			<div className="max-w-wrap container-px py-6 sm:py-8 md:py-10" id="products">
			<FilterBar search={sp.search} category={sp.category} sort={sp.sort} />

			{data.items.length === 0 ? (
					<div className="mt-8 sm:mt-12 card p-8 sm:p-12 md:p-16 text-center">
						<div className="max-w-md mx-auto">
							<div className="text-4xl sm:text-6xl mb-4">🔍</div>
							<h2 className="text-xl sm:text-2xl font-bold text-[--color-darktext] mb-3">No products found</h2>
							<p className="text-base sm:text-lg text-[--color-muted] mb-6 leading-relaxed">
								{data.totalCount === 0 && !sp.search && !sp.category
									? "Unable to load products. Please check your database connection or contact support."
									: "We couldn't find any products matching your search criteria. Try adjusting your filters or contact us for assistance."}
							</p>
							<div className="flex flex-wrap justify-center gap-3">
								<Link href="/shop" className="btn btn-primary">
									View All Products
								</Link>
								<Link href="/contact" className="btn btn-outline">
									Contact Us
								</Link>
							</div>
						</div>
				</div>
			) : (
					<>
						<div className="mt-6 sm:mt-8 mb-4 sm:mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
							<div className="min-w-0">
								<h2 className="text-lg sm:text-xl font-bold text-[--color-darktext]">
									{sp.search ? `Search Results for "${sp.search}"` : "All Products"}
								</h2>
								{sp.category && (
									<p className="text-xs sm:text-sm text-[--color-muted] mt-1">Category: {sp.category}</p>
								)}
							</div>
							<div className="text-xs sm:text-sm text-[--color-muted] whitespace-nowrap">
								{data.totalCount} {data.totalCount === 1 ? 'product' : 'products'} found
							</div>
						</div>
						<div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
				{data.items.map((p) => (
						<ProductCard key={p.id} id={p.id} name={p.name} brand={p.brand} price={p.wholesale_price} image={p.images?.[0]} />
				))}
			</div>
					</>
			)}

			{data.totalCount > 0 && (
					<div className="mt-8 sm:mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
						<p className="text-[--color-muted] text-center sm:text-left">
							Showing <span className="font-semibold text-[--color-darktext]">{(data.page - 1) * data.pageSize + 1}</span>–<span className="font-semibold text-[--color-darktext]">{Math.min(data.page * data.pageSize, data.totalCount)}</span> of <span className="font-semibold text-[--color-darktext]">{data.totalCount}</span> results
				</p>
				<Pagination page={data.page} totalPages={data.totalPages} basePath="/shop" params={{ search: sp.search, category: sp.category, sort: sp.sort, pageSize }} />
			</div>
			)}
			</div>
		</div>
	);
}


