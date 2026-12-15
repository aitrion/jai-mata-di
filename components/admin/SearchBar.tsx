"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

interface SearchBarProps {
	/** Current search value from URL */
	currentSearch?: string;
	/** Placeholder text */
	placeholder?: string;
	/** Optional filter select options */
	filterOptions?: Array<{ value: string; label: string }>;
	/** Current filter value */
	currentFilter?: string;
	/** Filter label */
	filterLabel?: string;
	/** Custom filter parameter name (default: auto-generated from filterLabel) */
	filterParamName?: string;
	/** Base path for navigation */
	basePath?: string;
	/** Optional custom className for container */
	className?: string;
	/** Other URL parameters to keep when searching (e.g. a date range set elsewhere on the page). */
	keepParams?: string[];
}

/**
 * Reusable search bar with optional filter dropdown
 * Syncs with URL parameters and provides clear functionality
 */
export default function SearchBar({
	currentSearch = "",
	placeholder = "Search...",
	filterOptions,
	currentFilter,
	filterLabel,
	filterParamName,
	basePath,
	className,
	keepParams = [],
}: SearchBarProps) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const [search, setSearch] = useState(currentSearch);
	
	// Get filter from URL or prop
	const filterKey = filterParamName || filterLabel?.toLowerCase().replace(/\s+/g, "") || "filter";
	const urlFilter = filterOptions ? (searchParams.get(filterKey) || "") : "";
	const [filter, setFilter] = useState(currentFilter !== undefined ? currentFilter : urlFilter);

	// When the URL (or the parent) changes the search/filter, e.g. on Back or "Clear", show the new
	// values. Done while rendering rather than in an effect, as React recommends for syncing state
	// from props; the typed text is only replaced when the value from outside actually changes.
	const externalFilter = currentFilter !== undefined ? currentFilter : urlFilter;
	const [synced, setSynced] = useState({ search: currentSearch, filter: externalFilter });
	if (synced.search !== currentSearch || synced.filter !== externalFilter) {
		if (synced.search !== currentSearch) setSearch(currentSearch);
		if (synced.filter !== externalFilter) setFilter(externalFilter);
		setSynced({ search: currentSearch, filter: externalFilter });
	}

	const handleSearch = () => {
		const params = new URLSearchParams();
		params.set("page", "1");
		params.set("pageSize", searchParams.get("pageSize") || "20");
		if (search) params.set("search", search);
		for (const key of keepParams) {
			const value = searchParams.get(key);
			if (value) params.set(key, value);
		}
		if (filter && filterOptions) {
			const filterKey = filterParamName || filterLabel?.toLowerCase().replace(/\s+/g, "") || "filter";
			params.set(filterKey, filter);
		}
		const path = basePath || window.location.pathname;
		router.push(`${path}?${params.toString()}`);
	};

	const handleClear = () => {
		setSearch("");
		setFilter("");
		const path = basePath || window.location.pathname;
		router.push(path);
	};

	const hasActiveFilters = currentSearch || (filter && filterOptions);

	return (
		<div className={className || "mb-6 card p-4"}>
			<div className="flex flex-col sm:flex-row gap-4">
				<input
					type="text"
					placeholder={placeholder}
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					onKeyDown={(e) => e.key === "Enter" && handleSearch()}
					className="flex-1 rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-2 text-(--color-darktext) focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring)"
				/>
				{filterOptions && (
					<select
						value={filter}
						onChange={(e) => setFilter(e.target.value)}
						className="rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-2 text-(--color-darktext) focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring)"
					>
						<option value="">All {filterLabel}</option>
						{filterOptions.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				)}
				<button onClick={handleSearch} className="btn btn-primary">
					Search
				</button>
				{hasActiveFilters && (
					<button onClick={handleClear} className="btn btn-outline">
						Clear
					</button>
				)}
			</div>
		</div>
	);
}

