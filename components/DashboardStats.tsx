"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Order, Product } from "@/lib/types";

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

	if (loading) {
		return (
			<div className="card p-8 text-center">
				<p className="text-black">Loading dashboard...</p>
			</div>
		);
	}

	if (!data) {
		return (
			<div className="card p-8 text-center">
				<p className="text-black">Failed to load dashboard data</p>
			</div>
		);
	}

	const { stats, lowStockProducts, outOfStockProducts, topProducts, recentOrders } = data;

	return (
		<div className="space-y-6">
			{/* Revenue Stats */}
			<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
				<div className="card p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-black">
					<div className="flex items-center justify-between mb-2">
						<h3 className="text-sm font-semibold text-black">Total Revenue</h3>
						<svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
					</div>
					<p className="text-2xl font-bold text-black">₹{stats.totalRevenue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
					<p className="text-xs text-black mt-1">All time</p>
				</div>

				<div className="card p-6 bg-gradient-to-br from-green-50 to-green-100 border-2 border-black">
					<div className="flex items-center justify-between mb-2">
						<h3 className="text-sm font-semibold text-black">Today's Revenue</h3>
						<svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
						</svg>
					</div>
					<p className="text-2xl font-bold text-black">₹{stats.todayRevenue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
					<p className="text-xs text-black mt-1">{stats.todayOrders} orders today</p>
				</div>

				<div className="card p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-black">
					<div className="flex items-center justify-between mb-2">
						<h3 className="text-sm font-semibold text-black">This Week</h3>
						<svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
						</svg>
					</div>
					<p className="text-2xl font-bold text-black">₹{stats.weekRevenue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
					<p className="text-xs text-black mt-1">{stats.weekOrders} orders this week</p>
				</div>

				<div className="card p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-black">
					<div className="flex items-center justify-between mb-2">
						<h3 className="text-sm font-semibold text-black">This Month</h3>
						<svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
						</svg>
					</div>
					<p className="text-2xl font-bold text-black">₹{stats.monthRevenue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
					<p className="text-xs text-black mt-1">{stats.monthOrders} orders this month</p>
				</div>
			</div>

			{/* Quick Stats */}
			<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
				<div className="card p-6 border-2 border-black">
					<div className="flex items-center justify-between">
						<div>
							<p className="text-sm text-black mb-1">Total Orders</p>
							<p className="text-2xl font-bold text-black">{stats.totalOrders}</p>
						</div>
						<div className="flex flex-col gap-1 text-xs text-black">
							<span className="bg-yellow-100 px-2 py-1 rounded border border-black">Pending: {stats.pendingOrders}</span>
							<span className="bg-blue-100 px-2 py-1 rounded border border-black">Confirmed: {stats.confirmedOrders}</span>
							<span className="bg-green-100 px-2 py-1 rounded border border-black">Delivered: {stats.deliveredOrders}</span>
						</div>
					</div>
				</div>

				<div className="card p-6 border-2 border-black">
					<div>
						<p className="text-sm text-black mb-1">Total Products</p>
						<p className="text-2xl font-bold text-black">{stats.totalProducts}</p>
						<div className="mt-2 flex gap-2 text-xs">
							{stats.lowStockCount > 0 && (
								<span className="bg-yellow-100 text-black px-2 py-1 rounded border border-black">
									Low Stock: {stats.lowStockCount}
								</span>
							)}
							{stats.outOfStockCount > 0 && (
								<span className="bg-red-100 text-black px-2 py-1 rounded border border-black">
									Out of Stock: {stats.outOfStockCount}
								</span>
							)}
						</div>
					</div>
				</div>

				<div className="card p-6 border-2 border-black">
					<div>
						<p className="text-sm text-black mb-1">Total Shops</p>
						<p className="text-2xl font-bold text-black">{stats.totalShops}</p>
						<p className="text-xs text-black mt-2">Registered customers</p>
					</div>
				</div>

				<div className="card p-6 border-2 border-black">
					<div>
						<p className="text-sm text-black mb-1">Inventory Value</p>
						<p className="text-2xl font-bold text-black">₹{stats.inventoryValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
						<p className="text-xs text-black mt-2">Current stock value</p>
					</div>
				</div>
			</div>

			{/* Alerts and Recent Activity */}
			<div className="grid gap-6 lg:grid-cols-2">
				{/* Low Stock Alerts */}
				{(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
					<div className="card p-6 border-2 border-black">
						<h2 className="font-bold text-lg text-black mb-4 flex items-center gap-2">
							<svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
							</svg>
							Stock Alerts
						</h2>
						<div className="space-y-2 max-h-64 overflow-y-auto">
							{outOfStockProducts.length > 0 && (
								<div className="mb-3">
									<p className="text-xs font-semibold text-red-600 mb-2">Out of Stock:</p>
									{outOfStockProducts.map((product) => (
										<div key={product.id} className="flex justify-between items-center p-2 bg-red-50 rounded border border-red-200 mb-1">
											<span className="text-sm text-black font-medium">{product.name}</span>
											<span className="text-xs text-red-600 font-bold">Stock: 0</span>
										</div>
									))}
								</div>
							)}
							{lowStockProducts.length > 0 && (
								<div>
									<p className="text-xs font-semibold text-yellow-600 mb-2">Low Stock:</p>
									{lowStockProducts.map((product) => (
										<div key={product.id} className="flex justify-between items-center p-2 bg-yellow-50 rounded border border-yellow-200 mb-1">
											<span className="text-sm text-black font-medium">{product.name}</span>
											<span className="text-xs text-yellow-600 font-bold">Stock: {product.stock}</span>
										</div>
									))}
								</div>
							)}
						</div>
						<Link href="/admin/products" className="btn btn-primary mt-4 w-full text-center text-sm">
							Manage Products
						</Link>
					</div>
				)}

				{/* Recent Orders */}
				<div className="card p-6 border-2 border-black">
					<h2 className="font-bold text-lg text-black mb-4 flex items-center gap-2">
						<svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
						</svg>
						Recent Orders
					</h2>
					{recentOrders.length === 0 ? (
						<p className="text-sm text-black">No recent orders</p>
					) : (
						<div className="space-y-2 max-h-64 overflow-y-auto">
							{recentOrders.map((order) => (
								<div key={order.id} className="flex justify-between items-center p-3 bg-gray-50 rounded border border-black">
									<div>
										<p className="text-sm font-semibold text-black">{order.id}</p>
										<p className="text-xs text-black">
											{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
										</p>
									</div>
									<div className="text-right">
										<p className="text-sm font-bold text-black">₹{order.total.toFixed(2)}</p>
										<span className={`text-xs px-2 py-1 rounded border border-black ${
											order.status === "delivered" ? "bg-green-100 text-green-800" :
											order.status === "confirmed" ? "bg-blue-100 text-blue-800" :
											order.status === "pending" ? "bg-yellow-100 text-yellow-800" :
											"bg-gray-100 text-gray-800"
										}`}>
											{order.status}
										</span>
									</div>
								</div>
							))}
						</div>
					)}
					<Link href="/admin/orders" className="btn btn-primary mt-4 w-full text-center text-sm">
						View All Orders
					</Link>
				</div>
			</div>

			{/* Top Products */}
			{topProducts.length > 0 && (
				<div className="card p-6 border-2 border-black">
					<h2 className="font-bold text-lg text-black mb-4 flex items-center gap-2">
						<svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
						</svg>
						Top Selling Products
					</h2>
					<div className="overflow-x-auto">
						<table className="w-full">
							<thead>
								<tr className="border-b-2 border-black">
									<th className="text-left p-2 text-sm font-bold text-black">Product</th>
									<th className="text-left p-2 text-sm font-bold text-black">Brand</th>
									<th className="text-right p-2 text-sm font-bold text-black">Total Sold</th>
									<th className="text-right p-2 text-sm font-bold text-black">Price</th>
								</tr>
							</thead>
							<tbody>
								{topProducts.map((product) => (
									<tr key={product.id} className="border-b border-black">
										<td className="p-2 text-sm text-black">{product.name}</td>
										<td className="p-2 text-sm text-black">{product.brand}</td>
										<td className="p-2 text-sm text-black text-right font-semibold">{product.totalSold} units</td>
										<td className="p-2 text-sm text-black text-right">₹{product.wholesale_price.toFixed(2)}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			)}
		</div>
	);
}

