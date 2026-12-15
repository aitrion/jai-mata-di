"use client";

import { useToast } from "@/components/microcopy/Toast";
import PasswordInput from "./PasswordInput";
import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

interface RegisterFormProps {
	/** Callback when registration is successful */
	onSuccess: (email: string) => void;
}

/**
 * Registration form component for shop owners
 */
export default function RegisterForm({ onSuccess }: RegisterFormProps) {
	const { notify } = useToast();
	const lang = useLang();

	async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const email = String(form.get("email") || "");
		const password = String(form.get("password") || "");
		const name = String(form.get("name") || "");
		const phone = String(form.get("phone") || "");
		const address = String(form.get("address") || "");
		const gst_number = String(form.get("gst_number") || "");

		if (!email || !password) {
			notify(tr(lang, "Email and password are required", "ईमेल और पासवर्ड डालना ज़रूरी है"));
			return;
		}

		if (!name || !phone || !address) {
			notify(tr(lang, "Shop name, phone, and address are required", "दुकान का नाम, फ़ोन नंबर और पता डालना ज़रूरी है"));
			return;
		}

		try {
			const res = await fetch("/api/auth/register", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ email, password, name, phone, address, gst_number }),
			});

			if (res.ok) {
				const data = await res.json();
				notify(data.message || tr(lang, "Registration successful! Check your email for OTP.", "रजिस्ट्रेशन हो गया! OTP के लिए अपना ईमेल देखें।"));
				// In development, show OTP in console
				if (data.otp) {
					console.log("OTP (dev only):", data.otp);
					notify(`OTP (dev): ${data.otp}`);
				}
				onSuccess(email);
			} else {
				const error = await res.json();
				notify(error.error || tr(lang, "Registration failed", "रजिस्ट्रेशन नहीं हो सका"));
			}
		} catch {
			notify(tr(lang, "Error registering", "रजिस्टर करने में गड़बड़ हो गई"));
		}
	}

	return (
		<form className="space-y-5" onSubmit={handleSubmit}>
			<div className="grid gap-5 sm:grid-cols-2">
				<div className="space-y-2">
					<label className="block text-sm font-semibold text-(--color-darktext)">
						<T en="Shop Name" hi="दुकान का नाम" />
					</label>
					<input
						name="name"
						placeholder={tr(lang, "Enter shop name", "दुकान का नाम डालें")}
						className="w-full rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-3 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring)"
						required
					/>
				</div>
				<div className="space-y-2">
					<label className="block text-sm font-semibold text-(--color-darktext)">
						<T en="Phone Number" hi="फ़ोन नंबर" />
					</label>
					<input
						name="phone"
						type="tel"
						placeholder={tr(lang, "Enter phone number", "फ़ोन नंबर डालें")}
						className="w-full rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-3 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring)"
						required
					/>
				</div>
			</div>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-(--color-darktext)">
					<T en="Address" hi="पता" /> <span className="text-red-500">*</span>
				</label>
				<textarea
					name="address"
					rows={3}
					placeholder={tr(lang, "Enter shop address", "दुकान का पता डालें")}
					className="w-full rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-3 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring) resize-none"
					required
				/>
			</div>
			<div className="grid gap-5 sm:grid-cols-2">
				<div className="space-y-2">
					<label className="block text-sm font-semibold text-(--color-darktext)">
						<T en="Email Address" hi="ईमेल" /> <span className="text-red-500">*</span>
					</label>
					<input
						name="email"
						type="email"
						placeholder={tr(lang, "Enter your email", "अपना ईमेल डालें")}
						className="w-full rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-3 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring)"
						required
					/>
				</div>
				<div className="space-y-2">
					<label className="block text-sm font-semibold text-(--color-darktext)">
						<T en="GST Number" hi="GST नंबर" /> <span className="font-normal text-(--color-muted)"><T en="(optional)" hi="(ज़रूरी नहीं)" /></span>
					</label>
					<input
						name="gst_number"
						placeholder={tr(lang, "Enter GST number", "GST नंबर डालें")}
						className="w-full rounded-lg border-2 border-(--color-border-light) bg-white px-4 py-3 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-ring)"
					/>
				</div>
			</div>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-(--color-darktext)">
					<T en="Password" hi="पासवर्ड" /> <span className="text-red-500">*</span>
				</label>
				<PasswordInput name="password" placeholder={tr(lang, "Create a password", "नया पासवर्ड बनाएँ")} minLength={6} />
			</div>
			<button
				type="submit"
				className="btn btn-primary w-full text-base font-semibold"
			>
				<T en="Register Shop" hi="दुकान रजिस्टर करें" />
			</button>
			<p className="text-center text-xs text-(--color-muted)">
				<T en="By registering, you agree to verify your email address." hi="रजिस्टर करके आप अपना ईमेल वेरिफ़ाई करने के लिए सहमत हैं।" />
			</p>
		</form>
	);
}

