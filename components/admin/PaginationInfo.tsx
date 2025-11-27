"use client";

interface PaginationInfoProps {
	/** Current page number (1-based) */
	page: number;
	/** Number of items per page */
	pageSize: number;
	/** Total number of items */
	totalCount: number;
	/** Item type label (e.g., "products", "orders", "bills") */
	itemLabel: string;
}

/**
 * Displays pagination information in format: "Showing X–Y of Z items"
 */
export default function PaginationInfo({ page, pageSize, totalCount, itemLabel }: PaginationInfoProps) {
	const start = (page - 1) * pageSize + 1;
	const end = Math.min(page * pageSize, totalCount);

	return (
		<p className="text-sm text-[--color-muted]">
			Showing <span className="font-semibold text-[--color-darktext]">{start}</span>–<span className="font-semibold text-[--color-darktext]">{end}</span> of <span className="font-semibold text-[--color-darktext]">{totalCount}</span> {itemLabel}
		</p>
	);
}

