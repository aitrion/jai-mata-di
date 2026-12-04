"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

const VARIANTS = {
	light: "border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50",
	glass: "bg-white/15 text-white ring-1 ring-inset ring-white/30 hover:bg-white/25",
};

/** Re-runs the server query for the dashboard without a full page reload. */
export default function RefreshButton({ label = "Refresh", className = "", variant = "light" }: { label?: string; className?: string; variant?: keyof typeof VARIANTS }) {
	const router = useRouter();
	const [pending, startTransition] = useTransition();

	return (
		<button
			type="button"
			onClick={() => startTransition(() => router.refresh())}
			disabled={pending}
			aria-label="Refresh numbers"
			title="Refresh numbers"
			className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
		>
			<svg className={`h-4 w-4 ${pending ? "animate-spin" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
				<path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
			</svg>
			{label && <span>{label}</span>}
		</button>
	);
}
