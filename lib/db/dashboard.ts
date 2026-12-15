import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";
import { round2 } from "../billing";
import { LOW_STOCK_LIMIT } from "../stock";

/** Products with fewer than this many units (but more than 0) count as "low stock" (see lib/stock.ts). */
export { LOW_STOCK_LIMIT };
const TIME_ZONE = "Asia/Kolkata";
const CHART_DAYS = 30;

export type Period = { amount: number; bills: number; orders: number };
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export type DashboardData = {
	/** Today's date in India, YYYY-MM-DD. */
	today: string;
	sales: {
		today: Period;
		week: Period; // last 7 days including today
		month: Period; // 1st of this month → today
		lastMonthToDate: Period; // same days of last month, for comparison
		allTime: Period;
	};
	/** Sales per day for the last 30 days, oldest first. */
	daily: { date: string; amount: number; count: number }[];
	orders: Record<OrderStatus, number> & { total: number };
	stock: {
		products: number;
		value: number;
		lowCount: number;
		outCount: number;
		low: StockItem[];
		out: StockItem[];
	};
	shops: number;
	recentBills: { id: string; billNumber: string; billDate: string; customerName: string; items: number; total: number }[];
	recentOrders: { id: string; shopName: string; items: number; total: number; status: OrderStatus; date: string }[];
	topProducts: { name: string; qty: number; amount: number }[];
	topCustomers: { name: string; phone: string; bills: number; amount: number }[];
};

type StockItem = { id: string; name: string; packSize: string; stock: number };

/* ------------------------------ date helpers ------------------------------ */

const dayKeyFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });

/** YYYY-MM-DD of an instant, as a calendar day in India. */
function dayKey(value: string | Date): string {
	const d = value instanceof Date ? value : new Date(value);
	return Number.isNaN(d.getTime()) ? "" : dayKeyFormat.format(d);
}

/** Bills store a plain YYYY-MM-DD date; older ones may hold a full timestamp. */
function billDayKey(billDate: string, createdAt: string): string {
	if (/^\d{4}-\d{2}-\d{2}$/.test(billDate ?? "")) return billDate;
	return dayKey(billDate || createdAt);
}

function addDays(key: string, days: number): string {
	const [y, m, d] = key.split("-").map(Number);
	return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** The same day-of-month one month earlier (clamped to that month's last day). */
function sameDayLastMonth(key: string): { start: string; end: string } {
	const [y, m, d] = key.split("-").map(Number);
	const lastDayPrev = new Date(Date.UTC(y, m - 1, 0)).getUTCDate();
	const start = new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 10);
	const end = new Date(Date.UTC(y, m - 2, Math.min(d, lastDayPrev))).toISOString().slice(0, 10);
	return { start, end };
}

/* ------------------------------- main query ------------------------------- */

export async function getDashboardData(): Promise<DashboardData> {
	const db = await getDb();

	const [bills, orders, products, shops] = await Promise.all([
		db
			.collection("bills")
			.find({}, { projection: { billNumber: 1, billDate: 1, customerName: 1, customerPhone: 1, items: 1, total: 1, createdAt: 1 } })
			.sort({ createdAt: -1 })
			.toArray(),
		db.collection("orders").find({}, { projection: { shopId: 1, items: 1, total: 1, status: 1, createdAt: 1 } }).sort({ createdAt: -1 }).toArray(),
		// Images are base64 and can be megabytes each, so only take what the dashboard needs.
		db.collection("products").find({}, { projection: { name: 1, pack_size: 1, stock: 1, wholesale_price: 1 } }).toArray(),
		db.collection("shops").find({}, { projection: { name: 1 } }).toArray(),
	]);

	const today = dayKey(new Date());
	const weekStart = addDays(today, -6);
	const monthStart = today.slice(0, 8) + "01";
	const lastMonth = sameDayLastMonth(today);
	const chartStart = addDays(today, -(CHART_DAYS - 1));

	const empty = (): Period => ({ amount: 0, bills: 0, orders: 0 });
	const sales = { today: empty(), week: empty(), month: empty(), lastMonthToDate: empty(), allTime: empty() };
	const daily = new Map<string, { amount: number; count: number }>();
	for (let i = 0; i < CHART_DAYS; i++) daily.set(addDays(chartStart, i), { amount: 0, count: 0 });

	const record = (key: string, amount: number, kind: "bills" | "orders") => {
		const add = (p: Period) => {
			p.amount += amount;
			p[kind] += 1;
		};
		add(sales.allTime);
		if (key === today) add(sales.today);
		if (key >= weekStart && key <= today) add(sales.week);
		if (key >= monthStart && key <= today) add(sales.month);
		if (key >= lastMonth.start && key <= lastMonth.end) add(sales.lastMonthToDate);
		const day = daily.get(key);
		if (day) {
			day.amount += amount;
			day.count += 1;
		}
	};

	const productNames = new Map(products.map((p) => [p._id.toString(), String(p.name ?? "")]));
	const productSales = new Map<string, { name: string; qty: number; amount: number }>();
	const addProductSale = (id: string, name: string, qty: number, amount: number) => {
		const key = id || `name:${name.trim().toLowerCase()}`;
		const entry = productSales.get(key) ?? { name: productNames.get(id) || name, qty: 0, amount: 0 };
		entry.qty += qty;
		entry.amount += amount;
		productSales.set(key, entry);
	};

	const customers = new Map<string, { name: string; phone: string; bills: number; amount: number }>();

	for (const b of bills) {
		const total = Number(b.total) || 0;
		record(billDayKey(b.billDate, b.createdAt), total, "bills");
		for (const it of (b.items ?? []) as { productId?: string; productName?: string; qty?: number; amount?: number }[]) {
			addProductSale(it.productId ?? "", it.productName ?? "", Number(it.qty) || 0, Number(it.amount) || 0);
		}
		const phone = String(b.customerPhone ?? "").replace(/\D/g, "").slice(-10);
		const name = String(b.customerName ?? "").trim();
		const key = phone || name.toLowerCase();
		if (key) {
			const c = customers.get(key) ?? { name, phone: String(b.customerPhone ?? ""), bills: 0, amount: 0 };
			c.bills += 1;
			c.amount += total;
			customers.set(key, c);
		}
	}

	const orderCounts = { pending: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0, total: orders.length };
	for (const o of orders) {
		const status = (o.status ?? "pending") as OrderStatus;
		if (status in orderCounts) orderCounts[status] += 1;
		if (status === "cancelled") continue;
		record(dayKey(o.createdAt), Number(o.total) || 0, "orders");
		for (const it of (o.items ?? []) as { productId?: string; qty?: number; price?: number }[]) {
			const qty = Number(it.qty) || 0;
			addProductSale(it.productId ?? "", "", qty, qty * (Number(it.price) || 0));
		}
	}

	const roundPeriod = (p: Period): Period => ({ ...p, amount: round2(p.amount) });
	const toStockItem = (p: (typeof products)[number]): StockItem => ({
		id: p._id.toString(),
		name: String(p.name ?? ""),
		packSize: String(p.pack_size ?? ""),
		stock: Number(p.stock) || 0,
	});
	const out = products.filter((p) => (Number(p.stock) || 0) <= 0).map(toStockItem);
	const low = products
		.filter((p) => {
			const s = Number(p.stock) || 0;
			return s > 0 && s < LOW_STOCK_LIMIT;
		})
		.map(toStockItem)
		.sort((a, b) => a.stock - b.stock);

	const shopNames = new Map(shops.map((s) => [s._id.toString(), String(s.name ?? "")]));

	return {
		today,
		sales: {
			today: roundPeriod(sales.today),
			week: roundPeriod(sales.week),
			month: roundPeriod(sales.month),
			lastMonthToDate: roundPeriod(sales.lastMonthToDate),
			allTime: roundPeriod(sales.allTime),
		},
		daily: [...daily].map(([date, v]) => ({ date, amount: round2(v.amount), count: v.count })),
		orders: orderCounts,
		stock: {
			products: products.length,
			value: round2(products.reduce((s, p) => s + Math.max(Number(p.stock) || 0, 0) * (Number(p.wholesale_price) || 0), 0)),
			lowCount: low.length,
			outCount: out.length,
			low: low.slice(0, 6),
			out: out.slice(0, 6),
		},
		shops: shops.length,
		recentBills: bills.slice(0, 6).map((b) => ({
			id: (b._id as ObjectId).toString(),
			billNumber: String(b.billNumber ?? ""),
			billDate: billDayKey(b.billDate, b.createdAt),
			customerName: String(b.customerName ?? ""),
			items: Array.isArray(b.items) ? b.items.length : 0,
			total: Number(b.total) || 0,
		})),
		recentOrders: orders.slice(0, 5).map((o) => ({
			id: (o._id as ObjectId).toString(),
			shopName: shopNames.get(String(o.shopId)) || "Shop",
			items: Array.isArray(o.items) ? o.items.length : 0,
			total: Number(o.total) || 0,
			status: (o.status ?? "pending") as OrderStatus,
			date: dayKey(o.createdAt),
		})),
		topProducts: [...productSales.values()]
			.filter((p) => p.name && p.qty > 0)
			.sort((a, b) => b.amount - a.amount || b.qty - a.qty)
			.slice(0, 5)
			.map((p) => ({ ...p, amount: round2(p.amount) })),
		topCustomers: [...customers.values()]
			.sort((a, b) => b.amount - a.amount)
			.slice(0, 5)
			.map((c) => ({ ...c, amount: round2(c.amount) })),
	};
}
