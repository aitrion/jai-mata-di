"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { T } from "@/components/i18n/T";

export default function LogoutButton({ className }: { className?: string } = {}) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);

	const handleLogout = async () => {
		setIsLoading(true);
		try {
			const response = await fetch("/api/auth/logout", {
				method: "POST",
			});

			if (response.ok || response.redirected) {
				// Redirect to home page
				router.push("/");
				router.refresh();
			} else {
				console.error("Logout failed");
				setIsLoading(false);
			}
		} catch (error) {
			console.error("Error during logout:", error);
			setIsLoading(false);
		}
	};

	return (
		<button
			onClick={handleLogout}
			disabled={isLoading}
			className={className ?? "btn btn-outline flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"}
		>
			<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
				<path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
			</svg>
			<span>{isLoading ? <T en="Logging out..." hi="लॉग आउट हो रहा है..." /> : <T en="Logout" hi="लॉग आउट" />}</span>
		</button>
	);
}

