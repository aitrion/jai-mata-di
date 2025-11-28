import { Product, PaginatedResponse } from "../types";
import { generateMockProducts } from "../mock/generateProducts";

// In-memory catalog for prototype. Replace with DB implementation for production.
const allProducts: Product[] = generateMockProducts(150);

export type ProductQuery = {
	page?: number;
	pageSize?: number;
	search?: string;
	category?: string;
	manufacturer?: string;
	min_order_qty?: number;
	sort?: "relevance" | "price_asc" | "price_desc" | "newest";
};

function matchesSearch(p: Product, terms: string[]) {
	const hay = `${p.name} ${p.brand}`.toLowerCase();
	return terms.every((t) => hay.includes(t));
}

function sortProducts(products: Product[], sort?: ProductQuery["sort"], terms?: string[]) {
	// Stable sorting helpers; defaults to a simple "relevance" score using name/brand term matches
	if (sort === "price_asc") return [...products].sort((a, b) => a.wholesale_price - b.wholesale_price);
	if (sort === "price_desc") return [...products].sort((a, b) => b.wholesale_price - a.wholesale_price);
	if (sort === "newest") return [...products].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
	// relevance: naive ranking by term frequency in name/brand
	if (terms && terms.length) {
		return [...products].sort((a, b) => {
			const A = terms.reduce((acc, t) => acc + Number(a.name.toLowerCase().includes(t)) + Number(a.brand.toLowerCase().includes(t)), 0);
			const B = terms.reduce((acc, t) => acc + Number(b.name.toLowerCase().includes(t)) + Number(b.brand.toLowerCase().includes(t)), 0);
			return B - A;
		});
	}
	return products;
}

export function listProducts(query: ProductQuery): PaginatedResponse<Product> {
	// Applies filtering, sorting, and returns a paginated slice
	const {
		page = 1,
		pageSize = 12,
		search,
		category,
		manufacturer,
		min_order_qty,
		sort = "relevance",
	} = query;

	let filtered = allProducts;

	const terms = search?.trim()
		.toLowerCase()
		.split(/\s+/)
		.filter(Boolean);

	if (terms && terms.length) {
		filtered = filtered.filter((p) => matchesSearch(p, terms));
	}
	if (category) {
		const c = category.toLowerCase();
		filtered = filtered.filter((p) => p.categories.some((k) => k.toLowerCase() === c));
	}
	if (manufacturer) {
		const m = manufacturer.toLowerCase();
		filtered = filtered.filter((p) => p.manufacturer.toLowerCase() === m);
	}
	if (typeof min_order_qty === "number") {
		filtered = filtered.filter((p) => p.min_order_qty >= min_order_qty);
	}

	const sorted = sortProducts(filtered, sort, terms);

	// Pagination math
	const totalCount = sorted.length;
	const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
	const currentPage = Math.min(Math.max(1, page), totalPages);
	const start = (currentPage - 1) * pageSize;
	const items = sorted.slice(start, start + pageSize);

	return {
		items,
		totalCount,
		page: currentPage,
		pageSize,
		totalPages,
	};
}

export function getProductById(id: string): Product | undefined {
	// Simple lookup; replace with DB findById in production
	return allProducts.find((p) => p.id === id);
}


