"use client";

import { useToast } from "@/components/microcopy/Toast";
import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

interface VerifyOTPFormProps {
	/** Email address to verify */
	email: string;
	/** Callback when OTP is verified successfully */
	onSuccess: () => void;
	/** Callback to go back to login */
	onBackToLogin: () => void;
	/** Callback to resend OTP */
	onResendOTP: () => void;
}

/**
 * OTP verification form component
 */
export default function VerifyOTPForm({ email, onSuccess, onBackToLogin, onResendOTP }: VerifyOTPFormProps) {
	const { notify } = useToast();
	const lang = useLang();

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const code = String(form.get("otp") || "");

		try {
			const res = await fetch("/api/auth/verify-otp", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ email, code }),
			});

			if (res.ok) {
				notify(tr(lang, "Email verified successfully! You can now login.", "ईमेल वेरिफ़ाई हो गया! अब आप लॉग इन कर सकते हैं।"));
				onSuccess();
			} else {
				const error = await res.json();
				notify(error.error || tr(lang, "Invalid OTP", "OTP ग़लत है"));
			}
		} catch {
			notify(tr(lang, "Error verifying OTP", "OTP वेरिफ़ाई करने में गड़बड़ हो गई"));
		}
	}

	return (
		<form className="space-y-5" onSubmit={handleSubmit}>
			<div className="text-center">
				<div className="mb-3 inline-flex items-center justify-center rounded-full bg-linear-to-br from-(--color-secondary) to-(--color-primary) p-3 text-white">
					<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
						<path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
					</svg>
				</div>
				<h2 className="text-xl font-bold text-(--color-darktext)"><T en="Verify Your Email" hi="अपना ईमेल वेरिफ़ाई करें" /></h2>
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
			<button
				type="submit"
				className="btn btn-primary w-full text-base font-semibold"
			>
				<T en="Verify Email" hi="ईमेल वेरिफ़ाई करें" />
			</button>
			<div className="text-center">
				<button
					type="button"
					onClick={onResendOTP}
					className="text-sm text-(--color-primary) hover:underline"
				>
					<T en="Resend OTP" hi="OTP दोबारा भेजें" />
				</button>
			</div>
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

