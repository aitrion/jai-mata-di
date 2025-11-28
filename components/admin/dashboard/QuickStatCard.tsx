"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

/**
 * Badge interface for order status badges
 */
interface Badge {
	label: string;
	value: number;
	color: "yellow" | "blue" | "green";
}

/**
 * Alert interface for product alerts
 */
interface Alert {
	label: string;
	value: number;
	color: "yellow" | "red";
}

/**
 * Quick stat card component for displaying various statistics
 */
interface QuickStatCardProps {
	title: string;
	value: number | string;
	subtitle: string;
	icon: ReactNode;
	bgGradient: string;
	badges?: Badge[];
	alerts?: Alert[];
	index: number;
}

export default function QuickStatCard({
	title,
	value,
	subtitle,
	icon,
	bgGradient,
	badges,
	alerts,
	index,
}: QuickStatCardProps) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.4, delay: (index + 4) * 0.1 }}
			className={`card p-6 bg-gradient-to-br ${bgGradient} border-2 border-black hover:shadow-xl transition-all duration-300`}
		>
			<div className="flex items-center justify-between mb-4">
				<div className="text-indigo-600">{icon}</div>
				<div className="flex-1 ml-3">
					<p className="text-sm font-bold text-black mb-1">{title}</p>
					<p className="text-3xl font-bold text-black">{value}</p>
				</div>
			</div>
			<p className="text-xs font-medium text-black/70 mb-3">{subtitle}</p>

			{/* Badges for Orders */}
			{badges && badges.length > 0 && (
				<div className="flex flex-col gap-2 mt-3">
					{badges.map((badge) => {
						const bgColorClass =
							badge.color === "yellow"
								? "bg-yellow-100"
								: badge.color === "blue"
								? "bg-blue-100"
								: "bg-green-100";
						return (
							<div
								key={badge.label}
								className={`flex justify-between items-center px-3 py-1.5 rounded-lg border-2 border-black ${bgColorClass}`}
							>
								<span className="text-xs font-semibold text-black">{badge.label}</span>
								<span className="text-xs font-bold text-black">{badge.value}</span>
							</div>
						);
					})}
				</div>
			)}

			{/* Alerts for Products */}
			{alerts && alerts.length > 0 && (
				<div className="flex flex-wrap gap-2 mt-3">
					{alerts.map((alert) => {
						const bgColorClass = alert.color === "yellow" ? "bg-yellow-100" : "bg-red-100";
						return (
							<span
								key={alert.label}
								className={`text-xs font-semibold text-black px-2.5 py-1 rounded-lg border-2 border-black ${bgColorClass}`}
							>
								{alert.label}: {alert.value}
							</span>
						);
					})}
				</div>
			)}
		</motion.div>
	);
}

