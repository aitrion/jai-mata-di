"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Order } from "@/lib/types";

/**
 * Recent orders component for displaying recent order list
 */
interface RecentOrdersProps {
	recentOrders: Order[];
}

export default function RecentOrders({ recentOrders }: RecentOrdersProps) {
	return (
		<motion.div
			initial={{ opacity: 0, x: 20 }}
			animate={{ opacity: 1, x: 0 }}
			transition={{ duration: 0.5 }}
			className="card p-6 border-2 border-black bg-gradient-to-br from-blue-50 to-indigo-50"
		>
			<h2 className="font-bold text-lg text-black mb-4 flex items-center gap-2">
				<svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
					/>
				</svg>
				Recent Orders
			</h2>
			{recentOrders.length === 0 ? (
				<div className="text-center py-8">
					<svg
						className="w-16 h-16 text-gray-400 mx-auto mb-4"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
						/>
					</svg>
					<p className="text-sm font-medium text-black mb-2">No recent orders</p>
					<p className="text-xs text-black/70">Orders will appear here once they are placed</p>
				</div>
			) : (
				<div className="space-y-2 max-h-64 overflow-y-auto">
					{recentOrders.map((order, idx) => (
						<motion.div
							key={order.id}
							initial={{ opacity: 0, x: 20 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.3, delay: idx * 0.05 }}
							className="flex justify-between items-center p-3 bg-white rounded-lg border-2 border-black hover:shadow-md transition-all"
						>
							<div>
								<p className="text-sm font-bold text-black">#{order.id.slice(0, 8)}</p>
								<p className="text-xs font-medium text-black/70">
									{new Date(order.createdAt).toLocaleDateString("en-IN", {
										day: "2-digit",
										month: "short",
										year: "numeric",
									})}
								</p>
							</div>
							<div className="text-right">
								<p className="text-sm font-bold text-black mb-1">₹{order.total.toFixed(2)}</p>
								<span
									className={`text-xs font-semibold px-2.5 py-1 rounded-lg border-2 border-black ${
										order.status === "delivered"
											? "bg-green-100 text-green-800"
											: order.status === "confirmed"
											? "bg-blue-100 text-blue-800"
											: order.status === "pending"
											? "bg-yellow-100 text-yellow-800"
											: "bg-gray-100 text-gray-800"
									}`}
								>
									{order.status.toUpperCase()}
								</span>
							</div>
						</motion.div>
					))}
				</div>
			)}
			<Link
				href="/admin/orders"
				className="btn btn-primary mt-4 w-full text-center text-sm shadow-lg hover:shadow-xl transition-shadow"
			>
				View All Orders
			</Link>
		</motion.div>
	);
}

