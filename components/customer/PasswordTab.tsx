"use client";

import { useState } from "react";
import { useToast } from "@/components/microcopy/Toast";

const input =
	"h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15";

/**
 * Change password in two steps:
 *   1. current password → a 6-digit code is emailed
 *   2. code + new password (twice) → password changed; other devices are signed out
 */
export default function PasswordTab({ email }: { email: string }) {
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
		if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
		return data;
	}

	async function sendCode(e?: React.FormEvent) {
		e?.preventDefault();
		if (!current) return setError("Enter your current password");
		setBusy(true);
		setError("");
		try {
			const data = await post("/api/me/password/send-otp", { currentPassword: current });
			setStep("code");
			notify(`Code sent to ${data.email || email}`);
			if (data.otp) notify(`Code (development only): ${data.otp}`);
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setBusy(false);
		}
	}

	async function change(e: React.FormEvent) {
		e.preventDefault();
		if (!/^\d{6}$/.test(code.trim())) return setError("Enter the 6-digit code from the email");
		if (next.length < 6) return setError("The new password must be at least 6 characters long");
		if (next !== confirm) return setError("The two new passwords don't match");
		setBusy(true);
		setError("");
		try {
			await post("/api/me/password", { currentPassword: current, code: code.trim(), newPassword: next });
			setStep("done");
			setCurrent("");
			setCode("");
			setNext("");
			setConfirm("");
			notify("Password changed");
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
			<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>Change password</h2>

			{step === "done" ? (
				<div className="mt-4">
					<div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-800">
						<svg className="mt-0.5 h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden>
							<path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
						</svg>
						<div>
							<p className="font-semibold">Your password has been changed.</p>
							<p className="mt-0.5 text-sm text-emerald-700">Use the new password next time you log in. Any other phone or computer signed in to your account has been logged out.</p>
						</div>
					</div>
					<button type="button" onClick={startOver} className="mt-4 text-sm font-medium text-primary hover:underline">
						Change it again
					</button>
				</div>
			) : (
				<>
					<Steps step={step} />

					{step === "current" ? (
						<form onSubmit={sendCode} className="mt-5 space-y-4" noValidate>
							<PasswordField id="pw-current" label="Current password" value={current} onChange={(v) => (setCurrent(v), setError(""))} autoComplete="current-password" autoFocus />
							<p className="text-sm text-slate-600">
								We&apos;ll email a 6-digit code to <span className="font-medium text-slate-900">{email}</span> to make sure it&apos;s you.
							</p>
							<ErrorText error={error} />
							<button type="submit" disabled={busy || !current} className="btn btn-primary px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-60">
								{busy ? "Sending code…" : "Email me a code"}
							</button>
						</form>
					) : (
						<form onSubmit={change} className="mt-5 space-y-4" noValidate>
							<div>
								<label htmlFor="pw-code" className="mb-1.5 block text-sm font-semibold text-slate-800">
									6-digit code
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
									Sent to {email}. It works for 10 minutes.{" "}
									<button type="button" onClick={() => sendCode()} disabled={busy} className="font-medium text-primary hover:underline disabled:opacity-50">
										Send a new code
									</button>
								</p>
							</div>
							<PasswordField id="pw-new" label="New password" hint="At least 6 characters" value={next} onChange={(v) => (setNext(v), setError(""))} autoComplete="new-password" />
							<PasswordField
								id="pw-confirm"
								label="Re-enter new password"
								value={confirm}
								onChange={(v) => (setConfirm(v), setError(""))}
								autoComplete="new-password"
								invalid={mismatch}
							/>
							{mismatch && <p className="-mt-2 text-sm text-red-600">The passwords don&apos;t match yet.</p>}
							<ErrorText error={error} />
							<div className="flex flex-wrap items-center gap-3">
								<button type="submit" disabled={busy || code.length !== 6 || !next || !confirm || mismatch} className="btn btn-primary px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-60">
									{busy ? "Changing…" : "Change password"}
								</button>
								<button type="button" onClick={startOver} className="text-sm font-medium text-slate-500 hover:text-slate-800">
									Start over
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
	const items = ["Confirm it's you", "Set a new password"];
	const at = step === "current" ? 0 : 1;
	return (
		<ol className="mt-4 flex items-center gap-2 text-xs font-semibold sm:text-sm">
			{items.map((label, i) => (
				<li key={label} className="flex items-center gap-2">
					{i > 0 && <span className="h-px w-6 bg-slate-300 sm:w-10" aria-hidden />}
					<span
						className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${i < at ? "bg-emerald-500 text-white" : i === at ? "bg-primary text-white" : "bg-slate-100 text-slate-500"}`}
						aria-hidden
					>
						{i < at ? "✓" : i + 1}
					</span>
					<span className={i === at ? "text-slate-900" : "text-slate-500"} aria-current={i === at ? "step" : undefined}>
						{label}
					</span>
				</li>
			))}
		</ol>
	);
}

function PasswordField({
	id,
	label,
	hint,
	value,
	onChange,
	autoComplete,
	autoFocus,
	invalid,
}: {
	id: string;
	label: string;
	hint?: string;
	value: string;
	onChange: (v: string) => void;
	autoComplete: string;
	autoFocus?: boolean;
	invalid?: boolean;
}) {
	const [show, setShow] = useState(false);
	return (
		<div>
			<label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">
				{label}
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
					aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
				>
					{show ? "Hide" : "Show"}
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
