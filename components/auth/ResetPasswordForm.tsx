"use client";

import { useToast } from "@/components/microcopy/Toast";
import PasswordInput from "./PasswordInput";
import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

interface ResetPasswordFormProps {
	/** Email address for password reset */
	email: string;
	/** Callback when password is reset successfully */
	onSuccess: () => void;
	/** Callback to go back to login */
	onBackToLogin: () => void;
}

/**
 * Reset password form component
 */
export default function ResetPasswordForm({ email, onSuccess, onBackToLogin }: ResetPasswordFormProps) {
	const { notify } = useToast();
	const lang = useLang();

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const code = String(form.get("otp") || "");
		const newPassword = String(form.get("newPassword") || "");

		if (!code || !newPassword) {
			notify(tr(lang, "OTP and new password are required", "OTP और नया पासवर्ड डालना ज़रूरी है"));
			return;
		}

		try {
			const res = await fetch("/api/auth/reset-password", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ email, code, newPassword }),
			});

			if (res.ok) {
				const data = await res.json();
				notify(data.message || tr(lang, "Password reset successfully! You can now login.", "पासवर्ड रीसेट हो गया! अब आप लॉग इन कर सकते हैं।"));
				onSuccess();
			} else {
				const error = await res.json();
				notify(error.error || tr(lang, "Failed to reset password", "पासवर्ड रीसेट नहीं हो सका"));
			}
		} catch {
			notify(tr(lang, "Error resetting password", "पासवर्ड रीसेट करने में गड़बड़ हो गई"));
		}
	}

	return (
		<form className="space-y-5" onSubmit={handleSubmit}>
			<div className="text-center">
				<div className="mb-3 inline-flex items-center justify-center rounded-full bg-linear-to-br from-(--color-secondary) to-(--color-primary) p-3 text-white">
					<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
						<path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
					</svg>
				</div>
				<h2 className="text-xl font-bold text-(--color-darktext)"><T en="Set New Password" hi="नया पासवर्ड बनाएँ" /></h2>
				<p className="mt-2 text-sm text-(--color-muted)">
					<T en={<>We&apos;ve sent a verification code to <strong>{email}</strong></>} hi={<>हमने <strong>{email}</strong> पर वेरिफ़िकेशन कोड भेजा है</>} />
				</p>
			</div>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-(--color-darktext)">
					<T en="Enter OTP Code" hi="OTP कोड डालें" />
				</label>
				<input
					name="otp"
					type="text"
					placeholder="000000"
					maxLength={6}
					className="w-full rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-3 text-center text-2xl font-mono tracking-widest text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring)"
					required
				/>
			</div>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-(--color-darktext)">
					<T en="New Password" hi="नया पासवर्ड" />
				</label>
				<PasswordInput name="newPassword" placeholder={tr(lang, "Enter new password", "नया पासवर्ड डालें")} minLength={6} />
			</div>
			<button
				type="submit"
				className="btn btn-primary w-full text-base font-semibold"
			>
				<T en="Reset Password" hi="पासवर्ड रीसेट करें" />
			</button>
			<button
				type="button"
				onClick={onBackToLogin}
				className="w-full text-sm text-(--color-muted) hover:text-(--color-darktext)"
			>
				<T en="Back to Login" hi="लॉग इन पर वापस जाएँ" />
			</button>
		</form>
	);
}

