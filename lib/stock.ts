/**
 * Stock levels, shared by the admin dashboard, Inventory and the stock filter, so every page
 * counts "low stock" the same way. Safe to use in the browser (no database code here).
 */

/** Products with fewer than this many units (but more than 0) count as "low stock". */
export const LOW_STOCK_LIMIT = 20;

export type StockLevel = "out" | "low" | "ok";

export function stockLevel(stock: unknown): StockLevel {
	const s = Number(stock) || 0;
	if (s <= 0) return "out";
	return s < LOW_STOCK_LIMIT ? "low" : "ok";
}

/** Values of the Inventory "stock" filter. */
export const STOCK_FILTERS = ["low", "out"] as const;
export type StockFilter = (typeof STOCK_FILTERS)[number];
