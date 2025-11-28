"use client";

import { useState, useEffect } from "react";
import { Order, Product } from "@/lib/types";
import DashboardLoading from "./DashboardLoading";
import DashboardError from "./DashboardError";
import RevenueStats, { RevenueCardData } from "./RevenueStats";
import QuickStats, { QuickStatCardData } from "./QuickStats";
import StockAlerts from "./StockAlerts";
import RecentOrders from "./RecentOrders";
import TopProducts from "./TopProducts";

/**
 * Dashboard data interface
 */
interface DashboardData {
	stats: {
		totalRevenue: number;
		todayRevenue: number;
		weekRevenue: number;
		monthRevenue: number;
		totalOrders: number;
		todayOrders: number;
		weekOrders: number;
		monthOrders: number;
		pendingOrders: number;
		confirmedOrders: number;
		deliveredOrders: number;
		totalProducts: number;
		lowStockCount: number;
		outOfStockCount: number;
		totalShops: number;
		inventoryValue: number;
	};
	lowStockProducts: Product[];
	outOfStockProducts: Product[];
	topProducts: (Product & { totalSold: number })[];
	recentOrders: Order[];
}

/**
 * Main dashboard stats component
 * Fetches and displays all dashboard statistics
 */
export default function DashboardStats() {
	const [data, setData] = useState<DashboardData | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		fetchDashboardData();
	}, []);

	const fetchDashboardData = async () => {
		try {
			const res = await fetch("/api/admin/dashboard");
			if (res.ok) {
				const dashboardData = await res.json();
				setData(dashboardData);
			}
		} catch (error) {
			console.error("Failed to fetch dashboard data:", error);
		} finally {
			setLoading(false);
		}
	};

	// Loading state
	if (loading) {
		return <DashboardLoading />;
	}

	// Error state
	if (!data) {
		return (
			<DashboardError
				onRetry={() => {
					setLoading(true);
					fetchDashboardData();
				}}
			/>
		);
	}

	const { stats, lowStockProducts, outOfStockProducts, topProducts, recentOrders } = data;

	// Prepare revenue cards data
	const revenueCards: RevenueCardData[] = [
		{
			title: "Total Revenue",
			value: stats.totalRevenue,
			subtitle: "All time",
			icon: (
				<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
			),
			gradient: "from-blue-500 to-cyan-500",
			bgGradient: "from-blue-50 to-cyan-50",
		},
		{
			title: "Today's Revenue",
			value: stats.todayRevenue,
			subtitle: `${stats.todayOrders} orders today`,
			icon: (
				<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
					/>
				</svg>
			),
			gradient: "from-green-500 to-emerald-500",
			bgGradient: "from-green-50 to-emerald-50",
		},
		{
			title: "This Week",
			value: stats.weekRevenue,
			subtitle: `${stats.weekOrders} orders this week`,
			icon: (
				<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
					/>
				</svg>
			),
			gradient: "from-purple-500 to-pink-500",
			bgGradient: "from-purple-50 to-pink-50",
		},
		{
			title: "This Month",
			value: stats.monthRevenue,
			subtitle: `${stats.monthOrders} orders this month`,
			icon: (
				<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
					/>
				</svg>
			),
			gradient: "from-orange-500 to-red-500",
			bgGradient: "from-orange-50 to-red-50",
		},
	];

	// Prepare quick stats data
	const quickStats: QuickStatCardData[] = [
		{
			title: "Total Orders",
			value: stats.totalOrders,
			subtitle: "All orders",
			icon: (
				<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
					/>
				</svg>
			),
			gradient: "from-indigo-500 to-blue-500",
			bgGradient: "from-indigo-50 to-blue-50",
			badges: [
				{ label: "Pending", value: stats.pendingOrders, color: "yellow" },
				{ label: "Confirmed", value: stats.confirmedOrders, color: "blue" },
				{ label: "Delivered", value: stats.deliveredOrders, color: "green" },
			],
		},
		{
			title: "Total Products",
			value: stats.totalProducts,
			subtitle: "In catalog",
			icon: (
				<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
					/>
				</svg>
			),
			gradient: "from-teal-500 to-cyan-500",
			bgGradient: "from-teal-50 to-cyan-50",
			alerts: [
				stats.lowStockCount > 0 && {
					label: "Low Stock",
					value: stats.lowStockCount,
					color: "yellow" as const,
				},
				stats.outOfStockCount > 0 && {
					label: "Out of Stock",
					value: stats.outOfStockCount,
					color: "red" as const,
				},
			].filter(Boolean) as QuickStatCardData["alerts"],
		},
		{
			title: "Total Shops",
			value: stats.totalShops,
			subtitle: "Registered customers",
			icon: (
				<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
					/>
				</svg>
			),
			gradient: "from-violet-500 to-purple-500",
			bgGradient: "from-violet-50 to-purple-50",
		},
		{
			title: "Inventory Value",
			value: stats.inventoryValue,
			subtitle: "Current stock value",
			icon: (
				<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
					/>
				</svg>
			),
			gradient: "from-amber-500 to-orange-500",
			bgGradient: "from-amber-50 to-orange-50",
		},
	];

	return (
		<div className="space-y-8">
			{/* Revenue Stats */}
			<RevenueStats cards={revenueCards} />

			{/* Quick Stats */}
			<QuickStats stats={quickStats} />

			{/* Alerts and Recent Activity */}
			<div className="grid gap-6 lg:grid-cols-2">
				<StockAlerts
					lowStockProducts={lowStockProducts}
					outOfStockProducts={outOfStockProducts}
				/>
				<RecentOrders recentOrders={recentOrders} />
			</div>

			{/* Top Products */}
			<TopProducts topProducts={topProducts} />
		</div>
	);
}

