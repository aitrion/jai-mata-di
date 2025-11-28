"use client";

import QuickStatCard from "./QuickStatCard";
import { ReactNode } from "react";

/**
 * Badge interface for order status badges
 */
export interface Badge {
	label: string;
	value: number;
	color: "yellow" | "blue" | "green";
}

/**
 * Alert interface for product alerts
 */
export interface Alert {
	label: string;
	value: number;
	color: "yellow" | "red";
}

/**
 * Quick stat card data interface
 */
export interface QuickStatCardData {
	title: string;
	value: number | string;
	subtitle: string;
	icon: ReactNode;
	gradient: string;
	bgGradient: string;
	badges?: Badge[];
	alerts?: Alert[];
}

/**
 * Quick stats grid component
 */
interface QuickStatsProps {
	stats: QuickStatCardData[];
}

export default function QuickStats({ stats }: QuickStatsProps) {
	return (
		<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
			{stats.map((stat, idx) => (
				<QuickStatCard
					key={stat.title}
					title={stat.title}
					value={stat.value}
					subtitle={stat.subtitle}
					icon={stat.icon}
					bgGradient={stat.bgGradient}
					badges={stat.badges}
					alerts={stat.alerts}
					index={idx}
				/>
			))}
		</div>
	);
}

