"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface PageSizeSelectorProps {
	/** Current page size */
	currentPageSize: number;
	/** Available page size options */
	options?: number[];
	/** Optional custom className */
	className?: string;
}

/**
 * Dropdown selector for items per page
 * Updates URL parameters and resets to page 1
 */
export default function PageSizeSelector({ currentPageSize, options = [10, 20, 50, 100], className }: PageSizeSelectorProps) {
	const router = useRouter();
	const searchParams = useSearchParams();

	const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
		const params = new URLSearchParams(searchParams.toString());
		params.set("pageSize", e.target.value);
		params.set("page", "1");
		router.push(`?${params.toString()}`);
	};

	return (
		<select
			value={currentPageSize}
			onChange={handleChange}
			className={className || "rounded-lg border-2 border-[--color-border-light] bg-white px-3 py-1.5 text-sm text-[--color-darktext] focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring]"}
		>
			{options.map((size) => (
				<option key={size} value={size}>
					{size} per page
				</option>
			))}
		</select>
	);
}

