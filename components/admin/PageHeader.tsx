"use client";

import { ReactNode } from "react";
import BackButton from "./BackButton";

interface PageHeaderProps {
	/** Main page title */
	title: string;
	/** Optional subtitle/description */
	subtitle?: string;
	/** Optional action button on the right */
	action?: ReactNode;
	/** Show back button (default: true) */
	showBack?: boolean;
}

/**
 * Standardized page header for admin pages
 * Includes back button, title, subtitle, and optional action button
 */
export default function PageHeader({ title, subtitle, action, showBack = true }: PageHeaderProps) {
	return (
		<div className="mb-8 flex items-center justify-between">
			<div className="flex items-center gap-4">
				{showBack && <BackButton />}
				<div>
					<h1 className="heading-underline text-(length:--text-h1) font-semibold tracking-wide text-(--color-darktext)">{title}</h1>
					{subtitle && <p className="mt-2 text-(--color-muted)">{subtitle}</p>}
				</div>
			</div>
			{action && <div>{action}</div>}
		</div>
	);
}

