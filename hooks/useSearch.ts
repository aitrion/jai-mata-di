"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";

interface UseSearchOptions {
	/** Search parameter name in URL (default: "search") */
	paramName?: string;
	/** Initial search value */
	initialValue?: string;
}

/**
 * Custom hook for managing search state synchronized with URL parameters
 * @returns Search state and setter function
 */
export function useSearch(options: UseSearchOptions = {}) {
	const { paramName = "search", initialValue = "" } = options;
	const searchParams = useSearchParams();

	const currentSearch = searchParams.get(paramName) || initialValue;
	const [search, setSearch] = useState(currentSearch);

	useEffect(() => {
		setSearch(currentSearch);
	}, [currentSearch]);

	return {
		search,
		setSearch,
		currentSearch,
	};
}

