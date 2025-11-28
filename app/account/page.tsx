"use client";

import { useState } from "react";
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
		} catch (error) {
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
					<h1 className="heading-underline text-[--text-h1] font-semibold tracking-wide text-[--color-darktext]">Account</h1>
					<p className="mt-3 text-[--color-muted]">Sign in to your account or register as a new partner shop</p>
				</div>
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
			</div>
		</div>
	);
}
