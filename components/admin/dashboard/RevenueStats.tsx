"use client";

import RevenueCard from "./RevenueCard";
import { ReactNode } from "react";

/**
 * Revenue card data interface
 */
export interface RevenueCardData {
	title: string;
	value: number;
	subtitle: string;
	icon: ReactNode;
	gradient: string;
	bgGradient: string;
}

/**
 * Revenue stats grid component
 */
interface RevenueStatsProps {
	cards: RevenueCardData[];
}

export default function RevenueStats({ cards }: RevenueStatsProps) {
	return (
		<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
			{cards.map((card, idx) => (
				<RevenueCard
					key={card.title}
					title={card.title}
					value={card.value}
					subtitle={card.subtitle}
					icon={card.icon}
					bgGradient={card.bgGradient}
					index={idx}
				/>
			))}
		</div>
	);
}

