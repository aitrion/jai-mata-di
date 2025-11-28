"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Product } from "@/lib/types";

/**
 * Stock alerts component for displaying low stock and out of stock products
 */
interface StockAlertsProps {
	lowStockProducts: Product[];
	outOfStockProducts: Product[];
}

export default function StockAlerts({
	lowStockProducts,
	outOfStockProducts,
}: StockAlertsProps) {
	// Don't render if there are no alerts
	if (lowStockProducts.length === 0 && outOfStockProducts.length === 0) {
		return null;
	}

	return (
		<motion.div
			initial={{ opacity: 0, x: -20 }}
			animate={{ opacity: 1, x: 0 }}
			transition={{ duration: 0.5 }}
			className="card p-6 border-2 border-black bg-gradient-to-br from-red-50 to-orange-50"
		>
			<h2 className="font-bold text-lg text-black mb-4 flex items-center gap-2">
				<svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
					/>
				</svg>
				Stock Alerts
			</h2>
			<div className="space-y-2 max-h-64 overflow-y-auto">
				{outOfStockProducts.length > 0 && (
					<div className="mb-4">
						<p className="text-xs font-bold text-red-700 mb-2 uppercase tracking-wide">
							Out of Stock
						</p>
						{outOfStockProducts.map((product) => (
							<div
								key={product.id}
								className="flex justify-between items-center p-3 bg-red-100 rounded-lg border-2 border-red-300 mb-2 hover:bg-red-200 transition-colors"
							>
								<span className="text-sm font-semibold text-black">{product.name}</span>
								<span className="text-xs font-bold text-red-700 bg-white px-2 py-1 rounded border border-red-300">
									0
								</span>
							</div>
						))}
					</div>
				)}
				{lowStockProducts.length > 0 && (
					<div>
						<p className="text-xs font-bold text-yellow-700 mb-2 uppercase tracking-wide">
							Low Stock
						</p>
						{lowStockProducts.map((product) => (
							<div
								key={product.id}
								className="flex justify-between items-center p-3 bg-yellow-100 rounded-lg border-2 border-yellow-300 mb-2 hover:bg-yellow-200 transition-colors"
							>
								<span className="text-sm font-semibold text-black">{product.name}</span>
								<span className="text-xs font-bold text-yellow-700 bg-white px-2 py-1 rounded border border-yellow-300">
									{product.stock}
								</span>
							</div>
						))}
					</div>
				)}
			</div>
			<Link
				href="/admin/products"
				className="btn btn-primary mt-4 w-full text-center text-sm shadow-lg hover:shadow-xl transition-shadow"
			>
				Manage Products
			</Link>
		</motion.div>
	);
}

