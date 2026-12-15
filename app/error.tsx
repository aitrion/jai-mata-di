"use client";

import { useEffect } from "react";
import Link from "next/link";
import { T } from "@/components/i18n/T";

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
		<div className="min-h-screen flex items-center justify-center bg-(--background) p-4">
			<div className="max-w-md w-full card p-8 text-center">
				<div className="text-6xl mb-4">⚠️</div>
				<h1 className="text-2xl font-bold text-(--color-darktext) mb-4">
					<T en="Something went wrong" hi="कुछ गड़बड़ हो गई" />
				</h1>
				<p className="text-(--color-muted) mb-6 leading-relaxed">
					<T en="We encountered an unexpected error. Please try refreshing the page or contact us if the problem persists." hi="अचानक कोई गड़बड़ हो गई। कृपया पेज रिफ़्रेश करें, या दिक्कत बनी रहे तो हमसे संपर्क करें।" />
				</p>
				{process.env.NODE_ENV === "development" && (
					<div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-left">
						<p className="text-xs text-red-800 font-semibold mb-2"><T en="Error Details:" hi="गड़बड़ी की जानकारी:" /></p>
						<p className="text-xs text-red-700 font-mono break-all">{error.message}</p>
						{error.digest && (
							<p className="text-xs text-red-600 mt-2"><T en="Digest:" hi="कोड:" /> {error.digest}</p>
						)}
					</div>
				)}
				<div className="flex flex-wrap justify-center gap-3">
					<button onClick={reset} className="btn btn-primary">
						<T en="Try Again" hi="फिर से कोशिश करें" />
					</button>
					<Link href="/" className="btn btn-outline">
						<T en="Go Home" hi="होम पर जाएँ" />
					</Link>
					<Link href="/contact" className="btn btn-ghost">
						<T en="Contact Support" hi="मदद के लिए संपर्क करें" />
					</Link>
				</div>
			</div>
		</div>
	);
}

