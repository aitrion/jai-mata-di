"use client";

import { motion } from "framer-motion";
import { Product } from "@/lib/types";

/**
 * Top products component for displaying top selling products table
 */
interface TopProductsProps {
	topProducts: (Product & { totalSold: number })[];
}

export default function TopProducts({ topProducts }: TopProductsProps) {
	if (topProducts.length === 0) {
		return null;
	}

	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5 }}
			className="card p-6 border-2 border-black bg-gradient-to-br from-purple-50 to-pink-50"
		>
			<h2 className="font-bold text-lg text-black mb-4 flex items-center gap-2">
				<svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
					/>
				</svg>
				Top Selling Products
			</h2>
			<div className="overflow-x-auto">
				<table className="w-full">
					<thead>
						<tr className="border-b-2 border-black bg-white/50">
							<th className="text-left p-3 text-sm font-bold text-black">Product</th>
							<th className="text-left p-3 text-sm font-bold text-black">Brand</th>
							<th className="text-right p-3 text-sm font-bold text-black">Total Sold</th>
							<th className="text-right p-3 text-sm font-bold text-black">Price</th>
						</tr>
					</thead>
					<tbody>
						{topProducts.map((product, idx) => (
							<motion.tr
								key={product.id}
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								transition={{ duration: 0.3, delay: idx * 0.1 }}
								className="border-b border-black/20 hover:bg-white/50 transition-colors"
							>
								<td className="p-3 text-sm font-semibold text-black">{product.name}</td>
								<td className="p-3 text-sm text-black">{product.brand}</td>
								<td className="p-3 text-sm text-black text-right font-bold">
									{product.totalSold} units
								</td>
								<td className="p-3 text-sm text-black text-right font-semibold">
									₹{product.wholesale_price.toFixed(2)}
								</td>
							</motion.tr>
						))}
					</tbody>
				</table>
			</div>
		</motion.div>
	);
}

