"use client";

import { useToast } from "@/components/microcopy/Toast";
import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

interface ForgotPasswordFormProps {
	/** Callback when OTP is sent successfully */
	onSuccess: (email: string) => void;
	/** Callback to go back to login */
	onBackToLogin: () => void;
	/** Email to fill in (e.g. typed on the login form) */
	initialEmail?: string;
}

/**
 * Forgot password form component
 */
export default function ForgotPasswordForm({ onSuccess, onBackToLogin, initialEmail = "" }: ForgotPasswordFormProps) {
	const { notify } = useToast();
	const lang = useLang();

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const email = String(form.get("email") || "");

		if (!email) {
			notify(tr(lang, "Email is required", "ईमेल डालना ज़रूरी है"));
			return;
		}

		try {
			const res = await fetch("/api/auth/forgot-password", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ email }),
			});

			if (res.ok) {
				const data = await res.json();
				notify(data.message || tr(lang, "OTP sent to your email", "OTP आपके ईमेल पर भेज दिया गया है"));
				if (data.otp) {
					console.log("OTP (dev only):", data.otp);
					notify(`OTP (dev): ${data.otp}`);
				}
				onSuccess(email);
			} else {
				const error = await res.json();
				notify(error.error || tr(lang, "Failed to send reset OTP", "रीसेट OTP नहीं भेजा जा सका"));
			}
		} catch {
			notify(tr(lang, "Error processing request", "कुछ गड़बड़ हो गई, फिर से कोशिश करें"));
		}
	}

	return (
		<form className="space-y-5" onSubmit={handleSubmit}>
			<div className="text-center">
				<div className="mb-3 inline-flex items-center justify-center rounded-full bg-linear-to-br from-secondary to-primary p-3 text-white">
					<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
						<path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
					</svg>
				</div>
				<h2 className="text-xl font-bold text-darktext"><T en="Reset Password" hi="पासवर्ड रीसेट करें" /></h2>
				<p className="mt-2 text-sm text-muted">
					<T en={<>Enter your email address and we&apos;ll send you an OTP to reset your password.</>} hi="अपना ईमेल डालें, हम पासवर्ड रीसेट करने के लिए आपको OTP भेजेंगे।" />
				</p>
			</div>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-darktext">
					<T en="Email Address" hi="ईमेल" />
				</label>
				<input
					name="email"
					type="email"
					defaultValue={initialEmail}
					placeholder={tr(lang, "Enter your email", "अपना ईमेल डालें")}
					className="w-full rounded-lg border-2 border-border-light bg-white px-4 py-3 text-darktext transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
					required
				/>
			</div>
			<button
				type="submit"
				className="btn btn-primary w-full text-base font-semibold"
			>
				<T en="Send Reset OTP" hi="रीसेट OTP भेजें" />
			</button>
			<button
				type="button"
				onClick={onBackToLogin}
				className="w-full text-sm text-muted hover:text-darktext"
			>
				<T en="Back to Login" hi="लॉग इन पर वापस जाएँ" />
			</button>
		</form>
	);
}

