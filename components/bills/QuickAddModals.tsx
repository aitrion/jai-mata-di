"use client";

import { FormEvent, ReactNode, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Product, Shop } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Modal: bottom sheet on phones, centred dialog on larger screens      */
/* ------------------------------------------------------------------ */

function Modal({
	open,
	onClose,
	title,
	subtitle,
	children,
}: {
	open: boolean;
	onClose: () => void;
	title: string;
	subtitle?: string;
	/** Usually a <ModalForm>, which provides the scrolling body and the fixed button bar. */
	children: ReactNode;
}) {
	const titleId = useId();
	const panelRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
		document.addEventListener("keydown", onKey);
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		// Focus the first empty field (or the first field) once the panel is in place.
		const t = setTimeout(() => {
			const fields = Array.from(panelRef.current?.querySelectorAll<HTMLInputElement>("input, textarea") ?? []);
			(fields.find((f) => !f.value) ?? fields[0])?.focus();
		}, 80);
		return () => {
			document.removeEventListener("keydown", onKey);
			document.body.style.overflow = prevOverflow;
			clearTimeout(t);
		};
	}, [open, onClose]);

	if (typeof document === "undefined") return null;

	return createPortal(
		<AnimatePresence>
			{open && (
				<div className="fixed inset-0 z-70 flex items-end justify-center sm:items-center sm:p-6">
					<motion.div
						className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={onClose}
					/>
					<motion.div
						ref={panelRef}
						role="dialog"
						aria-modal="true"
						aria-labelledby={titleId}
						initial={{ opacity: 0, y: 40 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: 40 }}
						transition={{ type: "spring", damping: 30, stiffness: 380 }}
						className="relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-xl sm:rounded-2xl"
					>
						<div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" aria-hidden />
						<div className="flex items-start gap-3 border-b border-slate-100 px-5 pb-4 pt-3 sm:px-6 sm:pt-5">
							<div className="min-w-0 flex-1">
								<p id={titleId} className="text-lg font-semibold text-slate-900">
									{title}
								</p>
								{subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
							</div>
							<button
								type="button"
								onClick={onClose}
								aria-label="Close"
								className="-mr-2 flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
							>
								<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
									<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
								</svg>
							</button>
						</div>
						{children}
					</motion.div>
				</div>
			)}
		</AnimatePresence>,
		document.body,
	);
}

/* ------------------------------------------------------------------ */
/* Shared form bits                                                    */
/* ------------------------------------------------------------------ */

const inputBase =
	"h-12 w-full rounded-xl border bg-white px-3.5 text-base text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:outline-none focus:ring-4";
const inputCls = (invalid: boolean) =>
	`${inputBase} ${invalid ? "border-red-400 focus:border-red-500 focus:ring-red-500/15" : "border-slate-300 focus:border-primary focus:ring-primary/15"}`;

function Field({
	label,
	required,
	hint,
	error,
	className = "",
	children,
}: {
	label: string;
	required?: boolean;
	hint?: string;
	error?: string;
	className?: string;
	children: ReactNode;
}) {
	return (
		<label className={`block ${className}`}>
			<span className="mb-1.5 flex items-center gap-1 text-sm font-medium text-slate-700">
				{label}
				{required && <span className="text-red-500">*</span>}
				{hint && <span className="font-normal text-slate-400">({hint})</span>}
			</span>
			{children}
			{error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
		</label>
	);
}

function ModalForm({
	onSubmit,
	onCancel,
	saving,
	submitLabel,
	children,
}: {
	onSubmit: (e: FormEvent) => void;
	onCancel: () => void;
	saving: boolean;
	submitLabel: string;
	children: ReactNode;
}) {
	return (
		<form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
			<div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">{children}</div>
			<div className="flex gap-3 border-t border-slate-100 bg-slate-50/80 px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6">
				<button
					type="button"
					onClick={onCancel}
					className="h-12 flex-1 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:flex-none sm:px-6"
				>
					Cancel
				</button>
				<button type="submit" disabled={saving} className="btn btn-primary h-12 min-h-0 flex-2 text-base sm:ml-auto sm:flex-none sm:px-6">
					{saving && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />}
					{saving ? "Saving…" : submitLabel}
				</button>
			</div>
		</form>
	);
}

function ErrorBanner({ message }: { message: string }) {
	if (!message) return null;
	return <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">{message}</p>;
}

const digits = (s: string) => s.replace(/\D/g, "");

/* ------------------------------------------------------------------ */
/* Add new customer (saved as a shop)                                  */
/* ------------------------------------------------------------------ */

type CustomerForm = { name: string; owner_name: string; phone: string; address: string; gst_number: string; email: string };

export function AddCustomerModal({
	open,
	initialQuery,
	onClose,
	onCreated,
}: {
	open: boolean;
	/** What was typed in the search box: used as the shop name, or the phone if it's a number. */
	initialQuery: string;
	onClose: () => void;
	onCreated: (shop: Shop) => void;
}) {
	return (
		<Modal
			open={open}
			onClose={onClose}
			title="Add new customer"
			subtitle="Saved to your shops, so you can pick it next time."
		>
			{open && <CustomerFormBody initialQuery={initialQuery} onClose={onClose} onCreated={onCreated} />}
		</Modal>
	);
}

function CustomerFormBody({ initialQuery, onClose, onCreated }: { initialQuery: string; onClose: () => void; onCreated: (shop: Shop) => void }) {
	const q = initialQuery.trim();
	const looksLikePhone = digits(q).length >= 5 && digits(q).length === q.replace(/[\s+-]/g, "").length;
	const [form, setForm] = useState<CustomerForm>({
		name: looksLikePhone ? "" : q,
		owner_name: "",
		phone: looksLikePhone ? q : "",
		address: "",
		gst_number: "",
		email: "",
	});
	const [touched, setTouched] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const errors = {
		name: !form.name.trim() ? "Enter the shop name" : "",
		owner_name: !form.owner_name.trim() ? "Enter the owner's name" : "",
		phone: digits(form.phone).length < 10 ? "Enter a valid phone number" : "",
		address: !form.address.trim() ? "Enter the address" : "",
		gst_number: form.gst_number && form.gst_number.trim().length !== 15 ? "GSTIN has 15 characters" : "",
		email: form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ? "Enter a valid email, or leave it empty" : "",
	};
	const show = (k: keyof typeof errors) => (touched ? errors[k] : "");
	const set = (patch: Partial<CustomerForm>) => setForm((f) => ({ ...f, ...patch }));

	const submit = async (e: FormEvent) => {
		e.preventDefault();
		setTouched(true);
		if (Object.values(errors).some(Boolean)) return;
		setSaving(true);
		setError("");
		try {
			const res = await fetch("/api/admin/shops", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name: form.name.trim(),
					owner_name: form.owner_name.trim(),
					phone: form.phone.trim(),
					address: form.address.trim(),
					gst_number: form.gst_number.trim().toUpperCase() || undefined,
					email: form.email.trim() || undefined,
				}),
			});
			if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Could not save the customer");
			onCreated(await res.json());
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setSaving(false);
		}
	};

	return (
		<ModalForm onSubmit={submit} onCancel={onClose} saving={saving} submitLabel="Save & use customer">
			<ErrorBanner message={error} />
			<div className="grid gap-4 sm:grid-cols-2">
				<Field label="Shop / customer name" required error={show("name")} className="sm:col-span-2">
					<input value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Shree Pharmacy" className={inputCls(!!show("name"))} />
				</Field>
				<Field label="Owner name" required error={show("owner_name")}>
					<input value={form.owner_name} onChange={(e) => set({ owner_name: e.target.value })} placeholder="e.g. Ramesh Kumar" autoComplete="name" className={inputCls(!!show("owner_name"))} />
				</Field>
				<Field label="Phone" required error={show("phone")}>
					<input type="tel" inputMode="tel" value={form.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="10-digit mobile" autoComplete="tel" className={inputCls(!!show("phone"))} />
				</Field>
				<Field label="Address" required error={show("address")} className="sm:col-span-2">
					<textarea rows={2} value={form.address} onChange={(e) => set({ address: e.target.value })} placeholder="Shop address, town, PIN" className={`${inputCls(!!show("address"))} h-auto resize-none py-3`} />
				</Field>
				<Field label="GSTIN" hint="Optional" error={show("gst_number")} className="sm:col-span-2">
					<input
						value={form.gst_number}
						onChange={(e) => set({ gst_number: e.target.value.toUpperCase() })}
						maxLength={15}
						placeholder="e.g. 10ABCDE1234F1Z5"
						className={`${inputCls(!!show("gst_number"))} font-mono uppercase tracking-wide placeholder:font-sans placeholder:normal-case placeholder:tracking-normal`}
					/>
				</Field>
				<Field label="Login email" hint="Optional, gives them a login" error={show("email")} className="sm:col-span-2">
					<input type="email" inputMode="email" autoComplete="off" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="customer@gmail.com" className={inputCls(!!show("email"))} />
				</Field>
			</div>
		</ModalForm>
	);
}

/* ------------------------------------------------------------------ */
/* Add new product (saved to the catalogue)                            */
/* ------------------------------------------------------------------ */

type ProductForm = {
	name: string;
	brand: string;
	manufacturer: string;
	pack_size: string;
	hsn_code: string;
	mrp: string;
	wholesale_price: string;
	stock: string;
	min_order_qty: string;
};

export function AddProductModal({
	open,
	initialQuery,
	onClose,
	onCreated,
}: {
	open: boolean;
	initialQuery: string;
	onClose: () => void;
	onCreated: (product: Product) => void;
}) {
	return (
		<Modal
			open={open}
			onClose={onClose}
			title="Add new product"
			subtitle="Saved to your catalogue and added to this bill."
		>
			{open && <ProductFormBody initialQuery={initialQuery} onClose={onClose} onCreated={onCreated} />}
		</Modal>
	);
}

function ProductFormBody({ initialQuery, onClose, onCreated }: { initialQuery: string; onClose: () => void; onCreated: (p: Product) => void }) {
	const [form, setForm] = useState<ProductForm>({
		name: initialQuery.trim(),
		brand: "",
		manufacturer: "",
		pack_size: "",
		hsn_code: "",
		mrp: "",
		wholesale_price: "",
		stock: "",
		min_order_qty: "1",
	});
	const [touched, setTouched] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const num = (v: string) => (v.trim() === "" ? NaN : Number(v));
	const errors = {
		name: !form.name.trim() ? "Enter the product name" : "",
		brand: !form.brand.trim() ? "Enter the brand" : "",
		manufacturer: !form.manufacturer.trim() ? "Enter the company" : "",
		mrp: !(num(form.mrp) > 0) ? "Enter the MRP" : "",
		wholesale_price: !(num(form.wholesale_price) > 0)
			? "Enter your selling rate"
			: num(form.mrp) > 0 && num(form.wholesale_price) > num(form.mrp)
				? "Rate is higher than MRP"
				: "",
		stock: !(num(form.stock) >= 0) ? "Enter stock (0 if none)" : "",
		min_order_qty: !(num(form.min_order_qty) >= 1) ? "At least 1" : "",
	};
	const show = (k: keyof typeof errors) => (touched ? errors[k] : "");
	const set = (patch: Partial<ProductForm>) => setForm((f) => ({ ...f, ...patch }));

	const submit = async (e: FormEvent) => {
		e.preventDefault();
		setTouched(true);
		if (Object.values(errors).some(Boolean)) return;
		setSaving(true);
		setError("");
		try {
			const res = await fetch("/api/admin/products", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name: form.name.trim(),
					brand: form.brand.trim(),
					manufacturer: form.manufacturer.trim(),
					pack_size: form.pack_size.trim(),
					hsn_code: form.hsn_code.trim(),
					mrp: num(form.mrp),
					wholesale_price: num(form.wholesale_price),
					stock: num(form.stock),
					min_order_qty: num(form.min_order_qty),
					images: [],
					categories: [],
				}),
			});
			if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Could not save the product");
			onCreated(await res.json());
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setSaving(false);
		}
	};

	const money = (key: "mrp" | "wholesale_price", label: string, placeholder: string) => (
		<Field label={label} required error={show(key)}>
			<div className="relative">
				<span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
				<input
					type="number"
					inputMode="decimal"
					min={0}
					step="0.01"
					value={form[key]}
					onChange={(e) => set({ [key]: e.target.value } as Partial<ProductForm>)}
					placeholder={placeholder}
					className={`${inputCls(!!show(key))} pl-8`}
				/>
			</div>
		</Field>
	);

	return (
		<ModalForm onSubmit={submit} onCancel={onClose} saving={saving} submitLabel="Save & add to bill">
			<ErrorBanner message={error} />
			<div className="grid grid-cols-2 gap-4">
				<Field label="Product name" required error={show("name")} className="col-span-2">
					<input value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Dolo 650 tab" className={inputCls(!!show("name"))} />
				</Field>
				<Field label="Brand" required error={show("brand")} className="col-span-2 min-[420px]:col-span-1">
					<input value={form.brand} onChange={(e) => set({ brand: e.target.value })} placeholder="e.g. Dolo" className={inputCls(!!show("brand"))} />
				</Field>
				<Field label="Company" required error={show("manufacturer")} className="col-span-2 min-[420px]:col-span-1">
					<input value={form.manufacturer} onChange={(e) => set({ manufacturer: e.target.value })} placeholder="e.g. Micro Labs" className={inputCls(!!show("manufacturer"))} />
				</Field>
				<Field label="Pack size" hint="Optional">
					<input value={form.pack_size} onChange={(e) => set({ pack_size: e.target.value })} placeholder="e.g. 10x15" className={inputCls(false)} />
				</Field>
				<Field label="HSN code" hint="Optional">
					<input value={form.hsn_code} onChange={(e) => set({ hsn_code: e.target.value })} placeholder="e.g. 3004" inputMode="numeric" className={inputCls(false)} />
				</Field>
				{money("mrp", "MRP", "0.00")}
				{money("wholesale_price", "Selling rate", "0.00")}
				<Field label="Stock" required error={show("stock")}>
					<input type="number" inputMode="numeric" min={0} value={form.stock} onChange={(e) => set({ stock: e.target.value })} placeholder="e.g. 100" className={inputCls(!!show("stock"))} />
				</Field>
				<Field label="Min. order qty" error={show("min_order_qty")}>
					<input type="number" inputMode="numeric" min={1} value={form.min_order_qty} onChange={(e) => set({ min_order_qty: e.target.value })} className={inputCls(!!show("min_order_qty"))} />
				</Field>
			</div>
		</ModalForm>
	);
}
