"use client";

import { useToast } from "@/components/microcopy/Toast";
import PasswordInput from "./PasswordInput";

interface RegisterFormProps {
	/** Callback when registration is successful */
	onSuccess: (email: string) => void;
}

/**
 * Registration form component for shop owners
 */
export default function RegisterForm({ onSuccess }: RegisterFormProps) {
	const { notify } = useToast();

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
			notify("Email and password are required");
			return;
		}

		if (!name || !phone || !address) {
			notify("Shop name, phone, and address are required");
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
				notify(data.message || "Registration successful! Check your email for OTP.");
				// In development, show OTP in console
				if (data.otp) {
					console.log("OTP (dev only):", data.otp);
					notify(`OTP (dev): ${data.otp}`);
				}
				onSuccess(email);
			} else {
				const error = await res.json();
				notify(error.error || "Registration failed");
			}
		} catch (error) {
			notify("Error registering");
		}
	}

	return (
		<form className="space-y-5" onSubmit={handleSubmit}>
			<div className="grid gap-5 sm:grid-cols-2">
				<div className="space-y-2">
					<label className="block text-sm font-semibold text-[--color-darktext]">
						Shop Name
					</label>
					<input
						name="name"
						placeholder="Enter shop name"
						className="w-full rounded-lg border-2 border-[--color-border-light] bg-white px-4 py-3 text-[--color-darktext] transition-all duration-200 focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring]"
						required
					/>
				</div>
				<div className="space-y-2">
					<label className="block text-sm font-semibold text-[--color-darktext]">
						Phone Number
					</label>
					<input
						name="phone"
						type="tel"
						placeholder="Enter phone number"
						className="w-full rounded-lg border-2 border-[--color-border-light] bg-white px-4 py-3 text-[--color-darktext] transition-all duration-200 focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring]"
						required
					/>
				</div>
			</div>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-[--color-darktext]">
					Address <span className="text-red-500">*</span>
				</label>
				<textarea
					name="address"
					rows={3}
					placeholder="Enter shop address"
					className="w-full rounded-lg border-2 border-[--color-border-light] bg-white px-4 py-3 text-[--color-darktext] transition-all duration-200 focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring] resize-none"
					required
				/>
			</div>
			<div className="grid gap-5 sm:grid-cols-2">
				<div className="space-y-2">
					<label className="block text-sm font-semibold text-[--color-darktext]">
						Email Address <span className="text-red-500">*</span>
					</label>
					<input
						name="email"
						type="email"
						placeholder="Enter your email"
						className="w-full rounded-lg border-2 border-[--color-border-light] bg-white px-4 py-3 text-[--color-darktext] transition-all duration-200 focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring]"
						required
					/>
				</div>
				<div className="space-y-2">
					<label className="block text-sm font-semibold text-[--color-darktext]">
						GST Number <span className="font-normal text-[--color-muted]">(optional)</span>
					</label>
					<input
						name="gst_number"
						placeholder="Enter GST number"
						className="w-full rounded-lg border-2 border-[--color-border-light] bg-white px-4 py-3 text-[--color-darktext] transition-all duration-200 focus:border-[--color-primary] focus:outline-none focus:ring-2 focus:ring-[--color-ring]"
					/>
				</div>
			</div>
			<div className="space-y-2">
				<label className="block text-sm font-semibold text-[--color-darktext]">
					Password <span className="text-red-500">*</span>
				</label>
				<PasswordInput name="password" placeholder="Create a password" minLength={6} />
			</div>
			<button
				type="submit"
				className="btn btn-primary w-full text-base font-semibold"
			>
				Register Shop
			</button>
			<p className="text-center text-xs text-[--color-muted]">
				By registering, you agree to verify your email address.
			</p>
		</form>
	);
}

