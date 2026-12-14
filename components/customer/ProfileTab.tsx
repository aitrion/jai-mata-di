"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/microcopy/Toast";
import type { Shop } from "@/lib/types";

const input =
	"h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 disabled:bg-slate-50 disabled:text-slate-500";

type Form = { name: string; owner_name: string; phone: string; address: string; gst_number: string };

const fromShop = (s: Shop): Form => ({
	name: s.name ?? "",
	owner_name: s.owner_name ?? "",
	phone: s.phone ?? "",
	address: s.address ?? "",
	gst_number: s.gst_number ?? "",
});

/** The customer's shop details. These are printed on the bills Jai Mata Di makes for them. */
export default function ProfileTab({ shop, email }: { shop: Shop; email: string }) {
	const router = useRouter();
	const { notify } = useToast();
	const [saved, setSaved] = useState<Form>(() => fromShop(shop));
	const [form, setForm] = useState<Form>(saved);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const dirty = (Object.keys(form) as (keyof Form)[]).some((k) => form[k].trim() !== saved[k].trim());
	const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		setForm((f) => ({ ...f, [k]: k === "gst_number" ? e.target.value.toUpperCase() : e.target.value }));
		setError("");
	};

	async function save(e: React.FormEvent) {
		e.preventDefault();
		setSaving(true);
		setError("");
		try {
			const res = await fetch("/api/me/profile", {
				method: "PUT",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(form),
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.error || "Couldn't save your profile");
			const next = data.shop ? fromShop(data.shop) : form;
			setSaved(next);
			setForm(next);
			notify("Profile saved");
			router.refresh(); // the dashboard heading shows the shop name
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setSaving(false);
		}
	}

	return (
		<form onSubmit={save} className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6" noValidate>
			<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>Shop profile</h2>
			<p className="mt-1 text-sm text-slate-600">These details appear on the bills Jai Mata Di makes for your shop.</p>

			<div className="mt-5 grid gap-4 sm:grid-cols-2">
				<Field label="Shop name" htmlFor="p-name">
					<input id="p-name" value={form.name} onChange={set("name")} autoComplete="organization" className={input} required />
				</Field>
				<Field label="Owner name" htmlFor="p-owner">
					<input id="p-owner" value={form.owner_name} onChange={set("owner_name")} autoComplete="name" className={input} required />
				</Field>
				<Field label="Phone" htmlFor="p-phone">
					<input id="p-phone" value={form.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="10-digit mobile number" className={input} required />
				</Field>
				<Field label="GSTIN" hint="Optional" htmlFor="p-gst">
					<input id="p-gst" value={form.gst_number} onChange={set("gst_number")} maxLength={15} placeholder="e.g. 10ABCDE1234F1Z5" className={`${input} font-mono`} />
				</Field>
				<Field label="Shop address" htmlFor="p-address" className="sm:col-span-2">
					<textarea
						id="p-address"
						value={form.address}
						onChange={set("address")}
						rows={3}
						autoComplete="street-address"
						placeholder="Shop address, town, PIN"
						className={`${input} h-auto py-2.5`}
						required
					/>
				</Field>
				<Field label="Email" hint="Your login, can't be changed here" htmlFor="p-email" className="sm:col-span-2">
					<input id="p-email" value={email} disabled className={input} />
				</Field>
			</div>

			{error && (
				<p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
					{error}
				</p>
			)}

			<div className="mt-6 flex flex-wrap items-center gap-3">
				<button type="submit" disabled={saving || !dirty} className="btn btn-primary px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-60">
					{saving ? "Saving…" : "Save profile"}
				</button>
				{dirty && !saving && (
					<button type="button" onClick={() => (setForm(saved), setError(""))} className="text-sm font-medium text-slate-500 hover:text-slate-800">
						Undo changes
					</button>
				)}
			</div>
		</form>
	);
}

function Field({ label, hint, htmlFor, className = "", children }: { label: string; hint?: string; htmlFor: string; className?: string; children: ReactNode }) {
	return (
		<div className={className}>
			<label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-slate-800">
				{label}
				{hint && <span className="ml-1.5 font-normal text-slate-500">({hint})</span>}
			</label>
			{children}
		</div>
	);
}
