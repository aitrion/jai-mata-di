"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import PasswordInput from "./PasswordInput";
import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

interface LoginFormProps {
	/** Callback when forgot password is clicked (with the typed email, if an email was typed) */
	onForgotPassword: (email?: string) => void;
}

/** Only an email is passed on to "Forgot password" (codes go by email; a phone number isn't one). */
const emailOnly = (typed: string) => (typed.includes("@") ? typed.trim() : undefined);

/**
 * Login form: email or phone number, and password. The same form for the admin and for shops.
 */
export default function LoginForm({ onForgotPassword }: LoginFormProps) {
	const { notify } = useToast();
	const router = useRouter();
	const lang = useLang();
	/** "signing-in" while the login request runs, "opening" while the dashboard loads. */
	const [status, setStatus] = useState<"idle" | "signing-in" | "opening">("idle");

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		if (status !== "idle") return; // a second tap while waiting would log in twice
		const form = new FormData(e.currentTarget);
		const identifier = String(form.get("identifier") || "").trim();
		const password = String(form.get("password") || "");

		setStatus("signing-in");
		try {
			const res = await fetch("/api/auth/login", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ identifier, password }),
			});

			if (res.ok) {
				const data = await res.json();
				// Straight to the admin's dashboard. replace(), so Back doesn't return to the login form.
				// The button stays disabled until the new page takes over.
				setStatus("opening");
				router.replace(data.role === "admin" ? "/admin" : "/shop");
			} else {
				const error = await res.json().catch(() => null);
				setStatus("idle");
				if (error?.needsPassword) {
					// A login the admin made for their shop: take them straight to setting a password.
					notify(
						tr(
							lang,
							"Your shop's account is ready. Set your password: we'll email you a code.",
							"आपकी दुकान का अकाउंट तैयार है। अपना पासवर्ड सेट करें: हम आपको ईमेल पर कोड भेजेंगे।",
						),
					);
					onForgotPassword(emailOnly(identifier));
					return;
				}
				notify(
					res.status === 401 || !error?.error
						? tr(lang, "Wrong email/phone number or password", "ईमेल/फ़ोन नंबर या पासवर्ड ग़लत है")
						: error.error,
				);
			}
		} catch {
			notify(tr(lang, "Error logging in", "लॉग इन करने में गड़बड़ हो गई"));
			setStatus("idle");
		}
	}

	const busy = status !== "idle";

	return (
		<form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
			<div className="space-y-2">
				<label htmlFor="login-identifier" className="block text-sm font-semibold text-darktext">
					<T en="Email or Phone Number" hi="ईमेल या फ़ोन नंबर" />
				</label>
				<input
					id="login-identifier"
					name="identifier"
					type="text"
					autoComplete="username"
					autoCapitalize="none"
					spellCheck={false}
					placeholder={tr(lang, "Email or 10-digit phone number", "ईमेल या 10 अंकों का फ़ोन नंबर")}
					className="w-full rounded-lg border border-border-light bg-white px-4 py-3 text-sm sm:text-base text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted"
					required
				/>
			</div>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-darktext">
					<T en="Password" hi="पासवर्ड" />
				</label>
				<PasswordInput name="password" placeholder={tr(lang, "Enter your password", "अपना पासवर्ड डालें")} />
			</div>
			<div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-2">
				<button
					type="submit"
					disabled={busy}
					aria-busy={busy}
					className="btn btn-primary text-sm sm:text-base font-semibold w-full sm:w-auto disabled:cursor-wait disabled:opacity-80"
				>
					{busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />}
					{status === "signing-in" ? <T en="Signing in…" hi="लॉग इन हो रहा है…" /> : status === "opening" ? <T en="Opening…" hi="खुल रहा है…" /> : <T en="Sign In" hi="लॉग इन करें" />}
				</button>
				<button
					type="button"
					onClick={(e) => onForgotPassword(emailOnly(String(new FormData(e.currentTarget.form ?? undefined).get("identifier") ?? "")))}
					className="text-xs sm:text-sm text-primary hover:underline text-center sm:text-right"
				>
					<T en="Forgot Password?" hi="पासवर्ड भूल गए?" />
				</button>
			</div>
		</form>
	);
}

