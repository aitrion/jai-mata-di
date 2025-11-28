"use client";

import Link from "next/link";
import { ReactNode } from "react";

/**
 * Quick action item interface
 */
export interface QuickAction {
	title: string;
	description: string;
	href: string;
	icon: ReactNode;
	gradient: string;
	bgGradient: string;
}

/**
 * Quick actions component for admin dashboard
 */
interface QuickActionsProps {
	actions: QuickAction[];
}

export default function QuickActions({ actions }: QuickActionsProps) {
	return (
		<div className="mt-12 sm:mt-16">
			<h2 className="text-2xl sm:text-3xl font-bold text-black mb-6 sm:mb-8 flex items-center gap-3">
				<svg
					className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M13 10V3L4 14h7v7l9-11h-7z"
					/>
				</svg>
				Quick Actions
			</h2>
			<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{actions.map((action) => (
					<Link key={action.title} href={action.href}>
						<div
							className={`card p-6 sm:p-8 flex flex-col h-full bg-gradient-to-br ${action.bgGradient} border-2 border-black hover:shadow-2xl transition-all duration-300 group hover:-translate-y-2`}
						>
							<div className="mb-4 text-blue-600 group-hover:scale-110 transition-transform">
								{action.icon}
							</div>
							<h3 className="font-bold text-xl sm:text-2xl text-black mb-3 group-hover:text-black transition-colors">
								{action.title}
							</h3>
							<p className="text-sm sm:text-base text-black/80 flex-grow mb-6 leading-relaxed">
								{action.description}
							</p>
							<div
								className={`btn btn-primary mt-auto w-full text-center bg-gradient-to-r ${action.gradient} text-white border-2 border-black shadow-lg hover:shadow-xl transition-all`}
							>
								Manage {action.title}
							</div>
						</div>
					</Link>
				))}
			</div>
		</div>
	);
}

