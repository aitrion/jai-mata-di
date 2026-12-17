"use client";

import { useState, type ReactNode } from "react";
import { T } from "@/components/i18n/T";
import { useToast } from "@/components/microcopy/Toast";
import { useLang, tr } from "@/lib/i18n-client";

const input =
	"h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15";

/**
 * Change password in two steps:
 *   1. current password → a 6-digit code is emailed
 *   2. code + new password (twice) → password changed; other devices are signed out
 */
export default function PasswordTab({ email, apiBase = "/api/me/password" }: { email: string; /** Where the two steps are sent (the admin uses /api/admin/account/password). */ apiBase?: string }) {
	const lang = useLang();
	const { notify } = useToast();
	const [step, setStep] = useState<"current" | "code" | "done">("current");
	const [current, setCurrent] = useState("");
	const [code, setCode] = useState("");
	const [next, setNext] = useState("");
	const [confirm, setConfirm] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");

	const mismatch = confirm.length > 0 && next !== confirm;

	async function post(url: string, body: object) {
		const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
		const data = await res.json().catch(() => ({}));
		if (!res.ok) throw new Error(data.error || tr(lang, "Something went wrong. Please try again.", "कुछ गड़बड़ हो गई। फिर से कोशिश करें।"));
		return data;
	}

	async function sendCode(e?: React.FormEvent) {
		e?.preventDefault();
		if (!current) return setError(tr(lang, "Enter your current password", "अपना मौजूदा पासवर्ड डालें"));
		setBusy(true);
		setError("");
		try {
			const data = await post(`${apiBase}/send-otp`, { currentPassword: current });
			setStep("code");
			notify(tr(lang, `Code sent to ${data.email || email}`, `कोड ${data.email || email} पर भेज दिया गया`));
			if (data.otp) notify(tr(lang, `Code (development only): ${data.otp}`, `कोड (सिर्फ़ डेवलपमेंट के लिए): ${data.otp}`));
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setBusy(false);
		}
	}

	async function change(e: React.FormEvent) {
		e.preventDefault();
		if (!/^\d{6}$/.test(code.trim())) return setError(tr(lang, "Enter the 6-digit code from the email", "ईमेल में आया 6 अंकों का कोड डालें"));
		if (next.length < 6) return setError(tr(lang, "The new password must be at least 6 characters long", "नया पासवर्ड कम से कम 6 अक्षर का होना चाहिए"));
		if (next !== confirm) return setError(tr(lang, "The two new passwords don't match", "दोनों नए पासवर्ड मेल नहीं खाते"));
		setBusy(true);
		setError("");
		try {
			await post(apiBase, { currentPassword: current, code: code.trim(), newPassword: next });
			setStep("done");
			setCurrent("");
			setCode("");
			setNext("");
			setConfirm("");
			notify(tr(lang, "Password changed", "पासवर्ड बदल गया"));
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setBusy(false);
		}
	}

	const startOver = () => {
		setStep("current");
		setCode("");
		setNext("");
		setConfirm("");
		setError("");
	};

	return (
		<div id="password" className="scroll-mt-24 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
			<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>
				<T en="Change password" hi="पासवर्ड बदलें" />
			</h2>

			{step === "done" ? (
				<div className="mt-4">
					<div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-800">
						<svg className="mt-0.5 h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden>
							<path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
						</svg>
						<div>
							<p className="font-semibold">
								<T en="Your password has been changed." hi="आपका पासवर्ड बदल गया है।" />
							</p>
							<p className="mt-0.5 text-sm text-emerald-700">
								<T
									en="Use the new password next time you log in. Any other phone or computer signed in to your account has been logged out."
									hi="अगली बार लॉग इन करते समय नया पासवर्ड इस्तेमाल करें। आपके अकाउंट में लॉग इन बाकी सभी फ़ोन और कंप्यूटर से लॉग आउट कर दिया गया है।"
								/>
							</p>
						</div>
					</div>
					<button type="button" onClick={startOver} className="mt-4 text-sm font-medium text-primary hover:underline">
						<T en="Change it again" hi="फिर से बदलें" />
					</button>
				</div>
			) : (
				<>
					<Steps step={step} />

					{step === "current" ? (
						<form onSubmit={sendCode} className="mt-5 space-y-4" noValidate>
							<PasswordField id="pw-current" label="Current password" labelHi="मौजूदा पासवर्ड" value={current} onChange={(v) => (setCurrent(v), setError(""))} autoComplete="current-password" autoFocus />
							<p className="text-sm text-slate-600">
								<T
									en={
										<>
											We&apos;ll email a 6-digit code to <span className="font-medium text-slate-900">{email}</span> to make sure it&apos;s you.
										</>
									}
									hi={
										<>
											यह पक्का करने के लिए कि आप ही हैं, हम <span className="font-medium text-slate-900">{email}</span> पर 6 अंकों का कोड ईमेल करेंगे।
										</>
									}
								/>
							</p>
							<ErrorText error={error} />
							<button type="submit" disabled={busy || !current} className="btn btn-primary px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-60">
								{busy ? <T en="Sending code…" hi="कोड भेज रहे हैं…" /> : <T en="Email me a code" hi="मुझे कोड ईमेल करें" />}
							</button>
						</form>
					) : (
						<form onSubmit={change} className="mt-5 space-y-4" noValidate>
							<div>
								<label htmlFor="pw-code" className="mb-1.5 block text-sm font-semibold text-slate-800">
									<T en="6-digit code" hi="6 अंकों का कोड" />
								</label>
								<input
									id="pw-code"
									value={code}
									onChange={(e) => (setCode(e.target.value.replace(/\D/g, "").slice(0, 6)), setError(""))}
									inputMode="numeric"
									autoComplete="one-time-code"
									placeholder="••••••"
									autoFocus
									className={`${input} max-w-48 text-center font-mono text-lg tracking-[0.4em]`}
								/>
								<p className="mt-1.5 text-xs text-slate-500">
									<T en={`Sent to ${email}. It works for 10 minutes.`} hi={`${email} पर भेजा गया। यह 10 मिनट तक चलेगा।`} />{" "}
									<button type="button" onClick={() => sendCode()} disabled={busy} className="font-medium text-primary hover:underline disabled:opacity-50">
										<T en="Send a new code" hi="नया कोड भेजें" />
									</button>
								</p>
							</div>
							<PasswordField
								id="pw-new"
								label="New password"
								labelHi="नया पासवर्ड"
								hint={<T en="At least 6 characters" hi="कम से कम 6 अक्षर" />}
								value={next} onChange={(v) => (setNext(v), setError(""))} autoComplete="new-password" />
							<PasswordField
								id="pw-confirm"
								label="Re-enter new password"
								labelHi="नया पासवर्ड दोबारा डालें"
								value={confirm}
								onChange={(v) => (setConfirm(v), setError(""))}
								autoComplete="new-password"
								invalid={mismatch}
							/>
							{mismatch && <p className="-mt-2 text-sm text-red-600">
										<T en="The passwords don't match yet." hi="पासवर्ड अभी मेल नहीं खा रहे।" />
									</p>}
							<ErrorText error={error} />
							<div className="flex flex-wrap items-center gap-3">
								<button type="submit" disabled={busy || code.length !== 6 || !next || !confirm || mismatch} className="btn btn-primary px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-60">
									{busy ? <T en="Changing…" hi="बदल रहे हैं…" /> : <T en="Change password" hi="पासवर्ड बदलें" />}
								</button>
								<button type="button" onClick={startOver} className="text-sm font-medium text-slate-500 hover:text-slate-800">
									<T en="Start over" hi="फिर से शुरू करें" />
								</button>
							</div>
						</form>
					)}
				</>
			)}
		</div>
	);
}

function Steps({ step }: { step: "current" | "code" }) {
	const items = [
		["Confirm it's you", "पहचान कन्फ़र्म करें"],
		["Set a new password", "नया पासवर्ड बनाएँ"],
	] as const;
	const at = step === "current" ? 0 : 1;
	return (
		<ol className="mt-4 flex items-center gap-2 text-xs font-semibold sm:text-sm">
			{items.map(([label, labelHi], i) => (
				<li key={label} className="flex items-center gap-2">
					{i > 0 && <span className="h-px w-6 bg-slate-300 sm:w-10" aria-hidden />}
					<span
						className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${i < at ? "bg-emerald-500 text-white" : i === at ? "bg-primary text-white" : "bg-slate-100 text-slate-500"}`}
						aria-hidden
					>
						{i < at ? "✓" : i + 1}
					</span>
					<span className={i === at ? "text-slate-900" : "text-slate-500"} aria-current={i === at ? "step" : undefined}>
						<T en={label} hi={labelHi} />
					</span>
				</li>
			))}
		</ol>
	);
}

function PasswordField({
	id,
	label,
	labelHi,
	hint,
	value,
	onChange,
	autoComplete,
	autoFocus,
	invalid,
}: {
	id: string;
	label: string;
	labelHi: string;
	hint?: ReactNode;
	value: string;
	onChange: (v: string) => void;
	autoComplete: string;
	autoFocus?: boolean;
	invalid?: boolean;
}) {
	const lang = useLang();
	const [show, setShow] = useState(false);
	return (
		<div>
			<label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">
				<T en={label} hi={labelHi} />
				{hint && <span className="ml-1.5 font-normal text-slate-500">({hint})</span>}
			</label>
			<div className="relative">
				<input
					id={id}
					type={show ? "text" : "password"}
					value={value}
					onChange={(e) => onChange(e.target.value)}
					autoComplete={autoComplete}
					autoFocus={autoFocus}
					aria-invalid={invalid || undefined}
					className={`${input} pr-16 ${invalid ? "border-red-400" : ""}`}
				/>
				<button
					type="button"
					onClick={() => setShow((s) => !s)}
					className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
					aria-label={show ? tr(lang, `Hide ${label.toLowerCase()}`, `${labelHi} छिपाएँ`) : tr(lang, `Show ${label.toLowerCase()}`, `${labelHi} दिखाएँ`)}
				>
					{show ? <T en="Hide" hi="छिपाएँ" /> : <T en="Show" hi="दिखाएँ" />}
				</button>
			</div>
		</div>
	);
}

function ErrorText({ error }: { error: string }) {
	return error ? (
		<p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
			{error}
		</p>
	) : null;
}
