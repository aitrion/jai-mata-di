"use client";

import { useRouter } from "next/navigation";

interface BackButtonProps {
	/** Optional custom label for accessibility */
	ariaLabel?: string;
	/** Optional custom className */
	className?: string;
}

/**
 * Reusable back button component for admin pages
 * Navigates to the previous page in browser history
 */
export default function BackButton({ ariaLabel = "Go back", className }: BackButtonProps) {
	const router = useRouter();

	return (
		<button
			onClick={() => router.back()}
			className={className || "rounded-lg p-2 text-[--color-muted] transition-colors hover:bg-[--surface-2]"}
			aria-label={ariaLabel}
		>
			<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
				<path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
			</svg>
		</button>
	);
}

