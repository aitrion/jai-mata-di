"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";

interface PaginationState {
	page: number;
	pageSize: number;
	totalPages: number;
	totalCount: number;
}

interface UsePaginationOptions {
	/** Default page size */
	defaultPageSize?: number;
	/** Default page */
	defaultPage?: number;
}

/**
 * Custom hook for managing pagination state synchronized with URL parameters
 * @returns Pagination state and setter function
 */
export function usePagination(options: UsePaginationOptions = {}) {
	const { defaultPageSize = 20, defaultPage = 1 } = options;
	const searchParams = useSearchParams();

	const currentPage = Number(searchParams.get("page")) || defaultPage;
	const currentPageSize = Number(searchParams.get("pageSize")) || defaultPageSize;

	const [pagination, setPagination] = useState<PaginationState>({
		page: currentPage,
		pageSize: currentPageSize,
		totalPages: 1,
		totalCount: 0,
	});

	// Update pagination when URL params change
	useEffect(() => {
		setPagination((prev) => ({
			...prev,
			page: currentPage,
			pageSize: currentPageSize,
		}));
	}, [currentPage, currentPageSize]);

	return {
		pagination,
		setPagination,
		currentPage,
		currentPageSize,
	};
}

