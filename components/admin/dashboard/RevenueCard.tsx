"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

/**
 * Revenue card component for displaying revenue statistics
 */
interface RevenueCardProps {
	title: string;
	value: number;
	subtitle: string;
	icon: ReactNode;
	bgGradient: string;
	index: number;
}

export default function RevenueCard({
	title,
	value,
	subtitle,
	icon,
	bgGradient,
	index,
}: RevenueCardProps) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.4, delay: index * 0.1 }}
			className={`card p-6 bg-gradient-to-br ${bgGradient} border-2 border-black hover:shadow-xl transition-all duration-300 group`}
		>
			<div className="flex items-center justify-between mb-4">
				<h3 className="text-sm font-bold text-black uppercase tracking-wide">{title}</h3>
				<div className="text-blue-600 group-hover:scale-110 transition-transform">
					{icon}
				</div>
			</div>
			<p className="text-3xl font-bold text-black mb-1">
				₹{value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
			</p>
			<p className="text-xs font-medium text-black/70">{subtitle}</p>
		</motion.div>
	);
}

