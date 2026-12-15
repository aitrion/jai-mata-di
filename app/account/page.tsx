"use client";

import { useState } from "react";
import Link from "next/link";
import { useSignedInRole } from "@/lib/utils/useSignedInRole";
import { useToast } from "@/components/microcopy/Toast";
import TabSwitcher from "@/components/auth/TabSwitcher";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import VerifyOTPForm from "@/components/auth/VerifyOTPForm";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export default function AccountPage() {
	const [mode, setMode] = useState<"login" | "register" | "verify" | "forgot-password" | "reset-password">("login");
	const [registerEmail, setRegisterEmail] = useState("");
	const [resetEmail, setResetEmail] = useState("");
	const { notify } = useToast();
	// Display-only hint set at login; the pages it links to check the real session themselves.
	const signedInAs = useSignedInRole();

	async function resendOTP() {
		try {
			const res = await fetch("/api/auth/send-otp", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ email: registerEmail }),
			});

			if (res.ok) {
				const data = await res.json();
				notify("OTP resent to your email");
				if (data.otp) {
					console.log("OTP (dev only):", data.otp);
					notify(`OTP (dev): ${data.otp}`);
				}
			} else {
				const error = await res.json();
				notify(error.error || "Failed to resend OTP");
			}
		} catch {
			notify("Error resending OTP");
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
					<h1 className="heading-underline text-(length:--text-h1) font-semibold tracking-wide text-(--color-darktext)">Account</h1>
					<p className="mt-3 text-(--color-muted)">
						{signedInAs ? "Welcome back" : "Sign in to your account or register as a new partner shop"}
					</p>
				</div>
				{signedInAs ? (
					<div className="card p-6 sm:p-8 text-center">
						<div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
							<svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden>
								<path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
							</svg>
						</div>
						<p className="text-lg font-semibold text-(--color-darktext)">You&apos;re signed in</p>
						<p className="mt-1 text-sm text-(--color-muted)">
							{signedInAs === "admin" ? "Go straight back to your business dashboard." : "See your bills, khata and orders, or continue shopping."}
						</p>
						<div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
							<Link href={signedInAs === "admin" ? "/admin" : "/dashboard"} className="btn btn-primary px-6 py-3">
								{signedInAs === "admin" ? "Go to business dashboard" : "Go to my dashboard"}
							</Link>
							{signedInAs === "user" && (
								<Link href="/shop" className="btn btn-outline px-6 py-3">
									Go to shop
								</Link>
							)}
							<form action="/api/auth/logout" method="post">
								<button type="submit" className="btn btn-outline w-full px-6 py-3">
									Log out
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
