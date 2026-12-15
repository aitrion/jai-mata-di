"use client";

import { useState, FormEvent } from "react";
import { useToast } from "@/components/microcopy/Toast";
import emailjs from "@emailjs/browser";
import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

export default function ContactForm() {
	const { notify } = useToast();
	const lang = useLang();
	const [loading, setLoading] = useState(false);
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		message: "",
	});

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setLoading(true);

		try {
			// Check if EmailJS is configured
			const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
			const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
			const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;

			if (publicKey && serviceId && templateId) {
				// Use EmailJS (client-side)
				await emailjs.send(
					serviceId,
					templateId,
					{
						from_name: formData.name,
						from_email: formData.email,
						message: formData.message,
						to_email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "perfectkeshavraj@gmail.com",
					},
					publicKey
				);
				notify(tr(lang, "Message sent successfully! We'll get back to you soon.", "मैसेज भेज दिया गया! हम जल्द ही आपसे संपर्क करेंगे।"));
				setFormData({ name: "", email: "", message: "" });
			} else {
				// Fallback to API route (server-side Nodemailer)
				const response = await fetch("/api/contact", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify(formData),
				});

				const data = await response.json();

				if (!response.ok) {
					throw new Error(data.error || "Failed to send message");
				}

				notify(tr(lang, "Message sent successfully! We'll get back to you soon.", "मैसेज भेज दिया गया! हम जल्द ही आपसे संपर्क करेंगे।"));
				setFormData({ name: "", email: "", message: "" });
			}
		} catch (error) {
			console.error("Contact form error:", error);
			notify(tr(lang, "Failed to send message. Please try again or call us directly.", "मैसेज नहीं भेजा जा सका। फिर से कोशिश करें या हमें सीधे कॉल करें।"));
		} finally {
			setLoading(false);
		}
	}

	return (
		<form className="card p-6 sm:p-8 space-y-6" onSubmit={handleSubmit}>
			<div className="flex items-center gap-3 mb-2">
				<div className="h-12 w-12 rounded-xl bg-linear-to-br from-(--color-primary) to-(--color-secondary) flex items-center justify-center text-2xl shadow-lg">
					✉️
				</div>
				<div>
					<h2 className="text-2xl font-bold text-(--color-darktext)"><T en="Send us a Message" hi="हमें मैसेज भेजें" /></h2>
					<p className="text-sm text-(--color-muted) mt-1"><T en={<>We&apos;ll get back to you within 2 hours</>} hi="हम 2 घंटे के अंदर आपसे संपर्क करेंगे" /></p>
				</div>
			</div>
			<div>
				<label className="block text-sm font-semibold text-(--color-darktext) mb-2"><T en="Name" hi="नाम" /></label>
				<input
					name="name"
					value={formData.name}
					onChange={(e) => setFormData({ ...formData, name: e.target.value })}
					placeholder={tr(lang, "Your full name", "आपका पूरा नाम")}
					className="w-full rounded-xl border-2 border-(--color-border-light) bg-white px-4 py-3.5 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-4 focus:ring-(--color-primary)/10 shadow-sm hover:border-(--color-primary)/50"
					minLength={2}
					required
					disabled={loading}
				/>
			</div>
			<div>
				<label className="block text-sm font-semibold text-(--color-darktext) mb-2"><T en="Email" hi="ईमेल" /></label>
				<input
					type="email"
					name="email"
					value={formData.email}
					onChange={(e) => setFormData({ ...formData, email: e.target.value })}
					placeholder="name@example.com"
					className="w-full rounded-xl border-2 border-(--color-border-light) bg-white px-4 py-3.5 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-4 focus:ring-(--color-primary)/10 shadow-sm hover:border-(--color-primary)/50"
					required
					disabled={loading}
				/>
			</div>
			<div>
				<label className="block text-sm font-semibold text-(--color-darktext) mb-2"><T en="Message" hi="मैसेज" /></label>
				<textarea
					name="message"
					value={formData.message}
					onChange={(e) => setFormData({ ...formData, message: e.target.value })}
					rows={6}
					placeholder={tr(lang, "Tell us how we can help…", "बताइए, हम आपकी क्या मदद कर सकते हैं…")}
					className="w-full rounded-xl border-2 border-(--color-border-light) bg-white px-4 py-3.5 text-(--color-darktext) transition-all duration-200 focus:border-(--color-primary) focus:outline-none focus:ring-4 focus:ring-(--color-primary)/10 resize-none shadow-sm hover:border-(--color-primary)/50"
					required
					disabled={loading}
				/>
			</div>
			<div className="flex flex-wrap gap-3 pt-2">
				<button
					type="submit"
					className="btn btn-primary shadow-glow-hover flex-1 min-w-[140px]"
					disabled={loading}
				>
					{loading ? (
						<span className="flex items-center gap-2">
							<svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
								<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
								<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
							</svg>
							<T en="Sending..." hi="भेजा जा रहा है..." />
						</span>
					) : (
						<T en="Send Message" hi="मैसेज भेजें" />
					)}
				</button>
				<a className="btn btn-outline flex-1 min-w-[140px] justify-center" href="tel:+918789853926">
					<T en="Call Now" hi="अभी कॉल करें" />
				</a>
				<a
					className="btn btn-ghost flex-1 min-w-[140px] justify-center"
					href="https://wa.me/918789853926"
					target="_blank"
					rel="noreferrer"
				>
					WhatsApp
				</a>
			</div>
			<div className="pt-4 border-t border-(--border-light)">
				<p className="text-xs text-(--color-muted) text-center">
					<T
						en="By submitting, you agree to let us contact you about your enquiry. We respect your privacy."
						hi="भेजकर आप सहमति देते हैं कि हम आपकी पूछताछ के बारे में आपसे संपर्क करें। हम आपकी निजता का सम्मान करते हैं।"
					/>
				</p>
			</div>
		</form>
	);
}

