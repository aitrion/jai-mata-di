"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import PasswordInput from "./PasswordInput";

interface LoginFormProps {
	/** Callback when forgot password is clicked */
	onForgotPassword: () => void;
}

/**
 * Login form component
 */
export default function LoginForm({ onForgotPassword }: LoginFormProps) {
	const { notify } = useToast();
	const router = useRouter();
	/** "signing-in" while the login request runs, "opening" while the dashboard loads. */
	const [status, setStatus] = useState<"idle" | "signing-in" | "opening">("idle");

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		if (status !== "idle") return; // a second tap while waiting would log in twice
		const form = new FormData(e.currentTarget);
		const email = String(form.get("email") || "");
		const password = String(form.get("password") || "");

		setStatus("signing-in");
		try {
			const res = await fetch("/api/auth/login", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ email, password }),
			});

			if (res.ok) {
				const data = await res.json();
				// Straight to the admin's dashboard. replace(), so Back doesn't return to the login form.
				// The button stays disabled until the new page takes over.
				setStatus("opening");
				router.replace(data.role === "admin" ? "/admin" : "/shop");
			} else {
				const error = await res.json().catch(() => null);
				notify(error?.error || "Invalid credentials");
				setStatus("idle");
			}
		} catch {
			notify("Error logging in");
			setStatus("idle");
		}
	}

	const busy = status !== "idle";

	return (
		<form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-(--color-darktext)">
					Email Address
				</label>
				<input
					name="email"
					type="email"
					placeholder="Enter your email"
					className="w-full rounded-lg border border-(--border-light) bg-white px-4 py-3 text-sm sm:text-base text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring) placeholder:text-(--color-muted)"
					required
				/>
			</div>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-(--color-darktext)">
					Password
				</label>
				<PasswordInput name="password" placeholder="Enter your password" />
			</div>
			<div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-2">
				<button
					type="submit"
					disabled={busy}
					aria-busy={busy}
					className="btn btn-primary text-sm sm:text-base font-semibold w-full sm:w-auto disabled:cursor-wait disabled:opacity-80"
				>
					{busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />}
					{status === "signing-in" ? "Signing in…" : status === "opening" ? "Opening…" : "Sign In"}
				</button>
				<button
					type="button"
					onClick={onForgotPassword}
					className="text-xs sm:text-sm text-(--color-primary) hover:underline text-center sm:text-right"
				>
					Forgot Password?
				</button>
			</div>
		</form>
	);
}

