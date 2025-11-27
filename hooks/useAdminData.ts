"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import { usePagination } from "./usePagination";

interface UseAdminDataOptions<T> {
	/** API endpoint URL */
	endpoint: string;
	/** Function to build query parameters */
	buildParams?: (searchParams: URLSearchParams) => URLSearchParams;
	/** Item label for error messages */
	itemLabel?: string;
}

/**
 * Custom hook for fetching paginated admin data
 * Handles loading state, error handling, and pagination
 */
export function useAdminData<T>(options: UseAdminDataOptions<T>) {
	const { endpoint, buildParams, itemLabel = "items" } = options;
	const router = useRouter();
	const searchParams = useSearchParams();
	const { notify } = useToast();
	const { pagination, setPagination, currentPage, currentPageSize } = usePagination();

	const [data, setData] = useState<T[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		fetchData();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [currentPage, currentPageSize, searchParams.toString()]);

	async function fetchData() {
		try {
			setLoading(true);
			const params = buildParams
				? buildParams(new URLSearchParams())
				: new URLSearchParams({
						page: currentPage.toString(),
						pageSize: currentPageSize.toString(),
					});

			// Add current search params
			const currentParams = new URLSearchParams(searchParams.toString());
			currentParams.set("page", currentPage.toString());
			currentParams.set("pageSize", currentPageSize.toString());

			// Merge with buildParams if provided
			if (buildParams) {
				const built = buildParams(new URLSearchParams());
				built.forEach((value, key) => {
					currentParams.set(key, value);
				});
			}

			const res = await fetch(`${endpoint}?${currentParams.toString()}`);
			if (res.ok) {
				const responseData = await res.json();
				setData(responseData.items || []);
				setPagination({
					page: responseData.page || currentPage,
					pageSize: responseData.pageSize || currentPageSize,
					totalPages: responseData.totalPages || 1,
					totalCount: responseData.totalCount || 0,
				});
			} else {
				notify(`Failed to fetch ${itemLabel}`);
			}
		} catch (error) {
			notify(`Error loading ${itemLabel}`);
		} finally {
			setLoading(false);
		}
	}

	return {
		data,
		loading,
		pagination,
		refetch: fetchData,
	};
}

