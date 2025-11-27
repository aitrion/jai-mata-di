"use client";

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

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const email = String(form.get("email") || "");
		const password = String(form.get("password") || "");

		try {
			const res = await fetch("/api/auth/login", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ email, password }),
			});

			if (res.ok) {
				const data = await res.json();
				notify(`Logged in as ${data.role}`);
				router.refresh();
				if (data.role === "admin") {
					router.push("/admin");
				} else {
					router.push("/shop");
				}
			} else {
				const error = await res.json();
				notify(error.error || "Invalid credentials");
			}
		} catch (error) {
			notify("Error logging in");
		}
	}

	return (
		<form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-[--color-darktext]">
					Email Address
				</label>
				<input
					name="email"
					type="email"
					placeholder="Enter your email"
					className="w-full rounded-lg border border-[--border-light] bg-white px-4 py-3 text-sm sm:text-base text-[--color-darktext] transition-all duration-200 focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring] placeholder:text-[--color-muted]"
					required
				/>
			</div>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-[--color-darktext]">
					Password
				</label>
				<PasswordInput name="password" placeholder="Enter your password" />
			</div>
			<div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-2">
				<button
					type="submit"
					className="btn btn-primary text-sm sm:text-base font-semibold w-full sm:w-auto"
				>
					Sign In
				</button>
				<button
					type="button"
					onClick={onForgotPassword}
					className="text-xs sm:text-sm text-[--color-primary] hover:underline text-center sm:text-right"
				>
					Forgot Password?
				</button>
			</div>
		</form>
	);
}

