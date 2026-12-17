"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import PasswordTab from "@/components/customer/PasswordTab";
import type { BusinessProfile } from "@/lib/business";

type Account = { name: string; email: string; phone: string };

const input =
	"h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 disabled:bg-slate-50 disabled:text-slate-500";

async function send(url: string, method: string, body: object) {
	const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
	const data = await res.json().catch(() => ({}));
	if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
	return data;
}

/** The three Settings cards: business details (for bills), the admin's login, and password. */
export default function SettingsForms({ business, businessLoadError, account }: { business: BusinessProfile; businessLoadError: boolean; account: Account }) {
	const [email, setEmail] = useState(account.email);
	return (
		<div className="grid gap-6 lg:grid-cols-2 lg:items-start">
			<BusinessCard initial={business} loadError={businessLoadError} />
			<div className="space-y-6">
				<AccountCard initial={account} onEmailChanged={setEmail} />
				<PasswordTab email={email} apiBase="/api/admin/account/password" />
			</div>
		</div>
	);
}

/* ------------------------------ business details ------------------------------ */

function BusinessCard({ initial, loadError }: { initial: BusinessProfile; loadError: boolean }) {
	const { notify } = useToast();
	const [saved, setSaved] = useState(initial);
	const [form, setForm] = useState(initial);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const set = (patch: Partial<BusinessProfile>) => (setForm((f) => ({ ...f, ...patch })), setError(""));
	const changed = JSON.stringify(form) !== JSON.stringify(saved);

	async function save(e: FormEvent) {
		e.preventDefault();
		if (busy) return;
		setBusy(true);
		setError("");
		try {
			const data = await send("/api/admin/settings/business", "PUT", form);
			setSaved(data);
			setForm(data);
			notify("Business details saved. New bills will show them.");
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setBusy(false);
		}
	}

	return (
		<Card title="Business details" hint="Printed at the top of every new bill. Bills you've already made keep the details they were made with.">
			{loadError ? (
				<p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
					Couldn&apos;t load the saved business details. Check the connection and refresh the page before editing them.
				</p>
			) : (
				<form onSubmit={save} className="mt-5 space-y-4" noValidate>
					<Field id="biz-name" label="Business name" required>
						<input id="biz-name" value={form.name} onChange={(e) => set({ name: e.target.value })} className={input} maxLength={120} required />
					</Field>
					<div className="grid gap-4 sm:grid-cols-2">
						<Field id="biz-tagline" label="Tagline" hint="Under the name">
							<input id="biz-tagline" value={form.tagline} onChange={(e) => set({ tagline: e.target.value })} placeholder="Medical Wholesaler" className={input} maxLength={80} />
						</Field>
						<Field id="biz-prop" label="Proprietor">
							<input id="biz-prop" value={form.proprietor} onChange={(e) => set({ proprietor: e.target.value })} className={input} maxLength={120} />
						</Field>
					</div>
					<div className="grid gap-4 sm:grid-cols-2">
						<Field id="biz-phone" label="Mobile number" required>
							<input id="biz-phone" value={form.phone} onChange={(e) => set({ phone: e.target.value })} inputMode="tel" autoComplete="tel" className={input} maxLength={20} required />
						</Field>
						<Field id="biz-email" label="Email" hint="Optional">
							<input id="biz-email" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} autoComplete="email" className={input} maxLength={254} />
						</Field>
					</div>
					<Field id="biz-gstin" label="GSTIN" required>
						<input
							id="biz-gstin"
							value={form.gstin}
							onChange={(e) => set({ gstin: e.target.value.toUpperCase() })}
							className={`${input} font-mono uppercase`}
							maxLength={15}
							spellCheck={false}
							required
						/>
					</Field>
					<Field id="biz-address" label="Address" required>
						<textarea
							id="biz-address"
							value={form.address}
							onChange={(e) => set({ address: e.target.value })}
							rows={3}
							maxLength={300}
							className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
							required
						/>
					</Field>
					<ErrorText error={error} />
					<div className="flex flex-wrap items-center gap-3">
						<button type="submit" disabled={busy || !changed} className="btn btn-primary px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-60">
							{busy ? "Saving…" : "Save business details"}
						</button>
						{changed && !busy && (
							<button type="button" onClick={() => (setForm(saved), setError(""))} className="text-sm font-medium text-slate-500 hover:text-slate-800">
								Undo changes
							</button>
						)}
					</div>
				</form>
			)}
		</Card>
	);
}

/* ------------------------------- the admin's login ------------------------------- */

function AccountCard({ initial, onEmailChanged }: { initial: Account; onEmailChanged: (email: string) => void }) {
	const { notify } = useToast();
	const router = useRouter();
	const [saved, setSaved] = useState(initial);
	const [form, setForm] = useState(initial);
	const [password, setPassword] = useState("");
	/** Set once a code was sent to the new email: the next save sends the code too. */
	const [codeFor, setCodeFor] = useState<string | null>(null);
	const [code, setCode] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");

	const changed = form.name.trim() !== saved.name || form.email.trim().toLowerCase() !== saved.email || form.phone.trim() !== saved.phone;
	const set = (patch: Partial<Account>) => {
		setForm((f) => ({ ...f, ...patch }));
		setError("");
		// A different email needs its own code.
		if (patch.email !== undefined) {
			setCodeFor(null);
			setCode("");
		}
	};

	const save = (e: FormEvent) => (e.preventDefault(), submit(!!codeFor));

	/** Saves; `withCode` sends the typed code (without it, a new email gets a fresh code). */
	async function submit(withCode: boolean) {
		if (busy) return;
		if (!password) return setError("Enter your current password to save these changes");
		if (withCode && code.length !== 6) return setError("Enter the 6-digit code sent to the new email");
		setBusy(true);
		setError("");
		try {
			const data = await send("/api/admin/account", "PUT", { ...form, currentPassword: password, ...(withCode ? { code } : {}) });
			if (data.needsCode) {
				setCodeFor(data.email);
				notify(`Code sent to ${data.email}`);
				if (data.otp) notify(`Code (development only): ${data.otp}`);
				return;
			}
			const next = { name: data.name, email: data.email, phone: data.phone };
			setSaved(next);
			setForm(next);
			setPassword("");
			setCodeFor(null);
			setCode("");
			onEmailChanged(data.email);
			notify("Login details saved");
			router.refresh(); // the dashboard greeting uses the name
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setBusy(false);
		}
	}

	function resendCode() {
		setCode("");
		submit(false);
	}

	return (
		<Card title="Your login" hint="You can log in with this email or this mobile number, and your password.">
			<form onSubmit={save} className="mt-5 space-y-4" noValidate>
				<Field id="acc-name" label="Your name" hint="Used in the dashboard greeting">
					<input id="acc-name" value={form.name} onChange={(e) => set({ name: e.target.value })} autoComplete="name" className={input} maxLength={120} />
				</Field>
				<div className="grid gap-4 sm:grid-cols-2">
					<Field id="acc-email" label="Login email" required>
						<input id="acc-email" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} autoComplete="email" spellCheck={false} className={input} maxLength={254} required />
					</Field>
					<Field id="acc-phone" label="Login mobile number" hint="Optional">
						<input id="acc-phone" value={form.phone} onChange={(e) => set({ phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="10-digit number" className={input} maxLength={20} />
					</Field>
				</div>

				{changed && (
					<Field id="acc-password" label="Current password" hint="Needed to save">
						<input id="acc-password" type="password" value={password} onChange={(e) => (setPassword(e.target.value), setError(""))} autoComplete="current-password" className={input} />
					</Field>
				)}

				{codeFor && (
					<div className="rounded-xl bg-sky-50 p-4">
						<label htmlFor="acc-code" className="mb-1.5 block text-sm font-semibold text-slate-800">
							6-digit code sent to {codeFor}
						</label>
						<input
							id="acc-code"
							value={code}
							onChange={(e) => (setCode(e.target.value.replace(/\D/g, "").slice(0, 6)), setError(""))}
							inputMode="numeric"
							autoComplete="one-time-code"
							placeholder="••••••"
							autoFocus
							className={`${input} max-w-48 text-center font-mono text-lg tracking-[0.4em]`}
						/>
						<p className="mt-1.5 text-xs text-slate-600">
							This confirms the new email is yours. It works for 10 minutes.{" "}
							<button type="button" onClick={resendCode} disabled={busy} className="font-medium text-primary hover:underline disabled:opacity-50">
								Send a new code
							</button>
						</p>
					</div>
				)}

				<ErrorText error={error} />
				<div className="flex flex-wrap items-center gap-3">
					<button type="submit" disabled={busy || !changed} className="btn btn-primary px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-60">
						{busy ? "Saving…" : codeFor ? "Confirm and save" : "Save login details"}
					</button>
					{changed && !busy && (
						<button
							type="button"
							onClick={() => (setForm(saved), setPassword(""), setCodeFor(null), setCode(""), setError(""))}
							className="text-sm font-medium text-slate-500 hover:text-slate-800"
						>
							Undo changes
						</button>
					)}
				</div>
			</form>
		</Card>
	);
}

/* ------------------------------------ bits ------------------------------------ */

function Card({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
	return (
		<section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6" aria-label={title}>
			<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>
				{title}
			</h2>
			<p className="mt-1 text-sm text-slate-500">{hint}</p>
			{children}
		</section>
	);
}

function Field({ id, label, hint, required, children }: { id: string; label: string; hint?: string; required?: boolean; children: ReactNode }) {
	return (
		<div>
			<label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">
				{label}
				{required && <span className="text-red-500"> *</span>}
				{hint && <span className="ml-1.5 font-normal text-slate-500">({hint})</span>}
			</label>
			{children}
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
