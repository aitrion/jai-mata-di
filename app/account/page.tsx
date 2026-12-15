"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignedInRole } from "@/lib/utils/useSignedInRole";
import { useToast } from "@/components/microcopy/Toast";
import TabSwitcher from "@/components/auth/TabSwitcher";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import VerifyOTPForm from "@/components/auth/VerifyOTPForm";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

export default function AccountPage() {
	const [mode, setMode] = useState<"login" | "register" | "verify" | "forgot-password" | "reset-password">("login");
	const [registerEmail, setRegisterEmail] = useState("");
	const [resetEmail, setResetEmail] = useState("");
	const { notify } = useToast();
	// Display-only hint set at login; the pages it links to check the real session themselves.
	const signedInAs = useSignedInRole();
	const router = useRouter();
	const lang = useLang();

	// An admin who is already signed in goes straight to the business dashboard (no "You're signed in" stop).
	useEffect(() => {
		if (signedInAs === "admin") router.replace("/admin");
	}, [signedInAs, router]);

	async function resendOTP() {
		try {
			const res = await fetch("/api/auth/send-otp", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ email: registerEmail }),
			});

			if (res.ok) {
				const data = await res.json();
				notify(tr(lang, "OTP resent to your email", "OTP आपके ईमेल पर दोबारा भेज दिया गया है"));
				if (data.otp) {
					console.log("OTP (dev only):", data.otp);
					notify(`OTP (dev): ${data.otp}`);
				}
			} else {
				const error = await res.json();
				notify(error.error || tr(lang, "Failed to resend OTP", "OTP दोबारा नहीं भेजा जा सका"));
			}
		} catch {
			notify(tr(lang, "Error resending OTP", "OTP दोबारा भेजने में गड़बड़ हो गई"));
		}
	}

	function handleRegisterSuccess(email: string) {
		setRegisterEmail(email);
		setMode("verify");
	}

	function handleVerifySuccess() {
		setMode("login");
		setRegisterEmail("");
	}

	function handleForgotPasswordSuccess(email: string) {
		setResetEmail(email);
		setMode("reset-password");
	}

	function handleResetPasswordSuccess() {
		setMode("login");
		setResetEmail("");
	}

	function handleBackToLogin() {
		setMode("login");
		setResetEmail("");
		setRegisterEmail("");
	}

	function handleTabChange(tab: "login" | "register") {
		setMode(tab);
	}

	return (
		<div className="max-w-wrap container-px py-12 min-h-[calc(100vh-200px)] flex items-center justify-center">
			<div className="w-full max-w-2xl">
				<div className="mb-8 text-center">
					<h1 className="heading-underline text-(length:--text-h1) font-semibold tracking-wide text-(--color-darktext)"><T en="Account" hi="अकाउंट" /></h1>
					<p className="mt-3 text-(--color-muted)">
						{signedInAs ? <T en="Welcome back" hi="आपका फिर से स्वागत है" /> : <T en="Sign in to your account or register as a new partner shop" hi="अपने अकाउंट में लॉग इन करें या नई पार्टनर दुकान के रूप में रजिस्टर करें" />}
					</p>
				</div>
				{signedInAs === "admin" ? (
					<div className="card flex flex-col items-center p-8 text-center sm:p-10" role="status" aria-live="polite">
						<span className="h-8 w-8 animate-spin rounded-full border-[3px] border-primary/20 border-t-primary" aria-hidden />
						<p className="mt-4 text-lg font-semibold text-(--color-darktext)"><T en="Opening your dashboard…" hi="आपका डैशबोर्ड खुल रहा है…" /></p>
						<Link href="/admin" replace className="mt-2 text-sm font-semibold text-primary hover:underline">
							<T en="Not opening? Tap here" hi="नहीं खुल रहा? यहाँ टैप करें" />
						</Link>
					</div>
				) : signedInAs ? (
					<div className="card p-6 sm:p-8 text-center">
						<div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
							<svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden>
								<path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
							</svg>
						</div>
						<p className="text-lg font-semibold text-(--color-darktext)"><T en={<>You&apos;re signed in</>} hi="आप लॉग इन हैं" /></p>
						<p className="mt-1 text-sm text-(--color-muted)">
							<T en="See your bills, khata and orders, or continue shopping." hi="अपने बिल, खाता और ऑर्डर देखें, या ख़रीदारी जारी रखें।" />
						</p>
						<div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
							<Link href="/dashboard" className="btn btn-primary px-6 py-3">
								<T en="Go to my dashboard" hi="मेरे डैशबोर्ड पर जाएँ" />
							</Link>
							<Link href="/shop" className="btn btn-outline px-6 py-3">
								<T en="Go to shop" hi="उत्पाद देखें" />
							</Link>
							<form action="/api/auth/logout" method="post">
								<button type="submit" className="btn btn-outline w-full px-6 py-3">
									<T en="Log out" hi="लॉग आउट" />
								</button>
							</form>
						</div>
					</div>
				) : (
				<>
				{/* Login/Register Card */}
				<div className="card overflow-hidden p-0">
					{/* Tab Switcher - Only show for login/register modes */}
					{(mode === "login" || mode === "register") && (
						<TabSwitcher
							activeTab={mode}
							onTabChange={handleTabChange}
						/>
					)}

					<div className="p-6 sm:p-8">
						{mode === "verify" ? (
							<VerifyOTPForm
								email={registerEmail}
								onSuccess={handleVerifySuccess}
								onBackToLogin={handleBackToLogin}
								onResendOTP={resendOTP}
							/>
						) : mode === "login" ? (
							<LoginForm
								onForgotPassword={() => {
									setMode("forgot-password");
									setResetEmail("");
								}}
							/>
						) : mode === "forgot-password" ? (
							<ForgotPasswordForm
								onSuccess={handleForgotPasswordSuccess}
								onBackToLogin={handleBackToLogin}
							/>
						) : mode === "reset-password" ? (
							<ResetPasswordForm
								email={resetEmail}
								onSuccess={handleResetPasswordSuccess}
								onBackToLogin={handleBackToLogin}
							/>
						) : (
							<RegisterForm onSuccess={handleRegisterSuccess} />
						)}
					</div>
				</div>
				</>
				)}
			</div>
		</div>
	);
}
