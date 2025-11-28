"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	useEffect(() => {
		console.error("Application error:", error);
	}, [error]);

	return (
		<div className="min-h-screen flex items-center justify-center bg-[--background] p-4">
			<div className="max-w-md w-full card p-8 text-center">
				<div className="text-6xl mb-4">⚠️</div>
				<h1 className="text-2xl font-bold text-[--color-darktext] mb-4">
					Something went wrong
				</h1>
				<p className="text-[--color-muted] mb-6 leading-relaxed">
					We encountered an unexpected error. Please try refreshing the page or contact us if the problem persists.
				</p>
				{process.env.NODE_ENV === "development" && (
					<div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-left">
						<p className="text-xs text-red-800 font-semibold mb-2">Error Details:</p>
						<p className="text-xs text-red-700 font-mono break-all">{error.message}</p>
						{error.digest && (
							<p className="text-xs text-red-600 mt-2">Digest: {error.digest}</p>
						)}
					</div>
				)}
				<div className="flex flex-wrap justify-center gap-3">
					<button onClick={reset} className="btn btn-primary">
						Try Again
					</button>
					<Link href="/" className="btn btn-outline">
						Go Home
					</Link>
					<Link href="/contact" className="btn btn-ghost">
						Contact Support
					</Link>
				</div>
			</div>
		</div>
	);
}

