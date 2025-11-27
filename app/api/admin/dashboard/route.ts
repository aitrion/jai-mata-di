import { requireAdmin } from "../_guard";
import { listAllOrders } from "@/lib/db/orders";
import { listProducts } from "@/lib/db/products";
import { listAllShops } from "@/lib/db/shops";
import { listAllBills } from "@/lib/db/bills";
import { NextResponse } from "next/server";

export async function GET() {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		// Fetch all data for dashboard stats
		const [orders, productsData, shops, bills] = await Promise.all([
			listAllOrders(),
			listProducts({ pageSize: 1000 }),
			listAllShops(),
			listAllBills(),
		]);

		const products = productsData.items;

		// Calculate date ranges
		const now = new Date();
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
		const thisWeek = new Date(today);
		thisWeek.setDate(today.getDate() - 7);
		const thisMonth = new Date(today);
		thisMonth.setMonth(today.getMonth() - 1);

		// Filter orders by date
		const todayOrders = orders.filter(
			(o) => new Date(o.createdAt) >= today
		);
		const weekOrders = orders.filter(
			(o) => new Date(o.createdAt) >= thisWeek
		);
		const monthOrders = orders.filter(
			(o) => new Date(o.createdAt) >= thisMonth
		);

		// Calculate totals
		const totalRevenue = orders
			.filter((o) => o.status !== "cancelled")
			.reduce((sum, o) => sum + o.total, 0);
		const todayRevenue = todayOrders
			.filter((o) => o.status !== "cancelled")
			.reduce((sum, o) => sum + o.total, 0);
		const weekRevenue = weekOrders
			.filter((o) => o.status !== "cancelled")
			.reduce((sum, o) => sum + o.total, 0);
		const monthRevenue = monthOrders
			.filter((o) => o.status !== "cancelled")
			.reduce((sum, o) => sum + o.total, 0);

		// Order status counts
		const pendingOrders = orders.filter((o) => o.status === "pending").length;
		const confirmedOrders = orders.filter((o) => o.status === "confirmed").length;
		const deliveredOrders = orders.filter((o) => o.status === "delivered").length;

		// Low stock products (stock < 20)
		const lowStockProducts = products.filter((p) => p.stock < 20);
		const outOfStockProducts = products.filter((p) => p.stock === 0);

		// Inventory value
		const inventoryValue = products.reduce(
			(sum, p) => sum + p.stock * p.wholesale_price,
			0
		);

		// Top selling products (by quantity in orders)
		const productSales: Record<string, number> = {};
		orders.forEach((order) => {
			order.items.forEach((item) => {
				productSales[item.productId] =
					(productSales[item.productId] || 0) + item.qty;
			});
		});

		const topProducts = Object.entries(productSales)
			.sort(([, a], [, b]) => b - a)
			.slice(0, 5)
			.map(([productId, qty]) => {
				const product = products.find((p) => p.id === productId);
				return product ? { ...product, totalSold: qty } : null;
			})
			.filter(Boolean);

		// Recent orders
		const recentOrders = orders
			.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
			.slice(0, 5);

		// Calculate bill statistics
		const totalBills = bills.length;
		const billsRevenue = bills.reduce((sum, b) => sum + b.total, 0);
		const todayBills = bills.filter(
			(b) => new Date(b.billDate) >= today
		).length;

		return NextResponse.json({
			stats: {
				totalRevenue,
				todayRevenue,
				weekRevenue,
				monthRevenue,
				totalOrders: orders.length,
				todayOrders: todayOrders.length,
				weekOrders: weekOrders.length,
				monthOrders: monthOrders.length,
				pendingOrders,
				confirmedOrders,
				deliveredOrders,
				totalProducts: products.length,
				lowStockCount: lowStockProducts.length,
				outOfStockCount: outOfStockProducts.length,
				totalShops: shops.length,
				inventoryValue,
				totalBills,
				billsRevenue,
				todayBills,
			},
			lowStockProducts: lowStockProducts.slice(0, 10),
			outOfStockProducts: outOfStockProducts.slice(0, 10),
			topProducts,
			recentOrders,
		});
	} catch (error) {
		console.error("Error fetching dashboard data:", error);
		return NextResponse.json(
			{ error: "Failed to fetch dashboard data" },
			{ status: 500 }
		);
	}
}

