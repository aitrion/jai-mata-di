'use client';

/**
 * Pagination
 * Numbered pager with ellipses, accessible labels, and small motion.
 * - Accepts current page, total pages, and a base path with persistent params.
 * - Renders nothing when there's only one page.
 */
import { motion } from "framer-motion";
import Link from "next/link";
import { tr, useLang } from "@/lib/i18n-client";

type Props = {
	/** Current page, 1-based */
	page: number;
	/** Total number of pages (>= 1) */
	totalPages: number;
	/** Base path, e.g. "/shop" */
	basePath: string;
	/** Additional query params to preserve across page links */
	params?: Record<string, string | number | undefined>;
};

export default function Pagination({ page, totalPages, basePath, params = {} }: Props) {
	const lang = useLang();
	if (totalPages <= 1) return null;
	const windowPages = getWindowPages(page, totalPages);
	return (
		<nav className="mt-8 flex items-center justify-center gap-2" aria-label={tr(lang, "Pagination Navigation", "पेज बदलें")}>
			{windowPages.map((n, idx) =>
				typeof n === "number" ? (
					<motion.div
						key={`${n}-${idx}`}
						initial={{ opacity: 0, y: 6 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.2) }}
						whileHover={{ y: -2 }}
					>
						<Link
							href={`${basePath}?${qs({ ...params, page: n })}`}
							className={`rounded-md px-3 py-2 ${n === page ? "bg-(--color-primary) text-white" : "bg-(--surface) text-(--color-darktext) border border-(--color-border-light)"}`}
							aria-current={n === page ? "page" : undefined}
						>
							{n}
						</Link>
					</motion.div>
				) : (
					<motion.span key={`${n}-${idx}`} className="px-2 text-(--color-muted)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
						…
					</motion.span>
				),
			)}
		</nav>
	);
}

function qs(obj: Record<string, string | number | null | undefined>) {
	// Build a URLSearchParams string while excluding undefined/empty values
	return new URLSearchParams(Object.entries(obj).reduce((acc, [k, v]) => {
		if (v !== undefined && v !== null && String(v).length) acc[k] = String(v);
		return acc;
	}, {} as Record<string, string>)).toString();
}

function getWindowPages(current: number, total: number) {
	// Generates a small page window like: [1, "…", 4, 5, 6, "…", 20]
	const pages: (number | string)[] = [];
	const windowSize = 5;
	const start = Math.max(1, current - 2);
	const end = Math.min(total, start + windowSize - 1);
	if (start > 1) {
		pages.push(1);
		if (start > 2) pages.push("…");
	}
	for (let i = start; i <= end; i++) pages.push(i);
	if (end < total) {
		if (end < total - 1) pages.push("…");
		pages.push(total);
	}
	return pages;
}


