"use client";

import { useMemo, useState } from "react";
import { T } from "@/components/i18n/T";
import { formatINR } from "@/lib/billing";
import { tr, useLang, type Lang } from "@/lib/i18n-client";
import {
	MSG,
	calculateBill,
	calculateProductTotal,
	duplicateProductName,
	generateInvoiceNumber,
	getShopBills,
	hasErrors,
	newId,
	saveShopBill,
	validateCustomer,
	validateDiscount,
	validateProducts,
	type DiscountType,
	type DraftProduct,
	type Errors,
	type ShopBill,
	type ShopBillCustomer,
	type ShopDetails,
} from "@/lib/shopBilling";
import { Icon } from "../icons";

const HI: Record<string, string> = {
	[MSG.name]: "ग्राहक का नाम डालना ज़रूरी है।",
	[MSG.mobileRequired]: "मोबाइल नंबर डालना ज़रूरी है।",
	[MSG.mobile]: "मोबाइल नंबर ठीक 10 अंकों का होना चाहिए।",
	[MSG.products]: "कम से कम एक उत्पाद जोड़ें।",
	[MSG.productName]: "उत्पाद का नाम डालना ज़रूरी है।",
	[MSG.quantity]: "मात्रा शून्य या उससे कम नहीं हो सकती।",
	[MSG.price]: "कीमत माइनस में नहीं हो सकती।",
	[MSG.discountPercent]: "प्रतिशत छूट 100% से ज़्यादा नहीं हो सकती।",
	[MSG.discountFixed]: "छूट की रकम सबटोटल से ज़्यादा नहीं हो सकती।",
};
const say = (lang: Lang, msg?: string) => (msg ? tr(lang, msg, HI[msg] ?? msg) : "");

const emptyCustomer: ShopBillCustomer = { name: "", mobile: "", address: "" };
const blankProduct = (): DraftProduct => ({ id: newId(), name: "", quantity: 0, price: 0 });

/**
 * New bill / Edit bill, with the same rules as Billing_System: customer name and a 10-digit mobile,
 * products typed by hand (name, quantity > 0, price ≥ 0, no product twice), and a discount in ₹ or %
 * that can't be more than the subtotal or 100%. Saving keeps the bill on this device only.
 */
export default function ShopBillForm({
	shopId,
	shop,
	editing,
	onSaved,
	onCancelEdit,
}: {
	shopId: string;
	/** Printed at the top of new bills (an edited bill keeps the details it was made with). */
	shop: ShopDetails;
	editing: ShopBill | null;
	onSaved: (bill: ShopBill, wasEdit: boolean) => void;
	onCancelEdit: () => void;
}) {
	const lang = useLang();
	const [customer, setCustomer] = useState<ShopBillCustomer>(() => ({ ...emptyCustomer, ...editing?.customer }));
	const [products, setProducts] = useState<DraftProduct[]>(() => (editing?.products.length ? editing.products.map((p) => ({ ...p })) : [blankProduct()]));
	const [discountType, setDiscountType] = useState<DiscountType>(editing?.discountType === "percentage" ? "percentage" : "fixed");
	const [discount, setDiscount] = useState<number | string>(editing?.discountValue ?? 0);
	const [errors, setErrors] = useState<Errors>({});
	const [actionError, setActionError] = useState("");

	const totals = useMemo(() => calculateBill(products, discount, discountType), [products, discount, discountType]);
	const named = products.filter((p) => String(p.name).trim()).length;

	const setError = (key: string, msg?: string) => setErrors((e) => ({ ...e, [key]: msg }));
	const updateProduct = (id: string, patch: Partial<DraftProduct>) => setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));

	/* ---------------- customer ---------------- */

	const changeName = (value: string) => {
		setCustomer((c) => ({ ...c, name: value }));
		setError("name", value.trim() ? undefined : MSG.name);
		setActionError("");
	};
	const changeMobile = (value: string) => {
		const digits = value.replace(/\D/g, "");
		setCustomer((c) => ({ ...c, mobile: digits }));
		setError("mobile", digits.length === 10 ? undefined : MSG.mobile);
		setActionError("");
	};

	/* ---------------- products ---------------- */

	const changeProductName = (id: string, value: string) => {
		updateProduct(id, { name: value });
		setErrors((e) => ({ ...e, [`name-${id}`]: value.trim() ? undefined : MSG.productName, duplicateProduct: undefined }));
	};
	const changeNumber = (id: string, field: "quantity" | "price", value: string) => {
		if (value !== "" && !/^\d*\.?\d*$/.test(value)) return; // digits and one dot only (no minus sign)
		updateProduct(id, { [field]: value });
		if (field === "quantity") setError(`quantity-${id}`, value === "" || !(Number(value) > 0) ? MSG.quantity : undefined);
		else setError(`price-${id}`, undefined);
	};
	/** A 0 is cleared when the box is tapped, so typing replaces it. */
	const clearZero = (id: string, field: "quantity" | "price", value: number | string) => {
		if (Number(value) === 0) updateProduct(id, { [field]: "" });
	};
	const normalize = (id: string, field: "quantity" | "price", value: string) => {
		const n = value === "" ? 0 : Number(value);
		updateProduct(id, { [field]: Number.isFinite(n) ? n : 0 });
	};

	const addProduct = () => {
		const productErrors = validateProducts(products);
		if (hasErrors(productErrors)) {
			setErrors((e) => ({ ...e, ...productErrors }));
			setActionError(tr(lang, "Enter a valid product name and quantity greater than zero before adding another product.", "दूसरा उत्पाद जोड़ने से पहले सही नाम और शून्य से ज़्यादा मात्रा डालें।"));
			return;
		}
		const dup = duplicateProductName(products);
		if (dup) {
			setError("duplicateProduct", dup);
			return;
		}
		setActionError("");
		setError("duplicateProduct", undefined);
		const p = blankProduct();
		setProducts((ps) => [...ps, p]);
		requestAnimationFrame(() => document.getElementById(`product-name-${p.id}`)?.focus());
	};

	const removeProduct = (id: string) => {
		setProducts((ps) => (ps.length > 1 ? ps.filter((p) => p.id !== id) : ps));
		setErrors((e) => ({ ...e, [`name-${id}`]: undefined, [`quantity-${id}`]: undefined, [`price-${id}`]: undefined, duplicateProduct: undefined }));
	};

	/* ---------------- discount ---------------- */

	const maxDiscount = discountType === "percentage" ? 100 : totals.subtotal;
	const changeDiscount = (value: string) => {
		if (value === "") setDiscount("");
		else setDiscount(Math.min(maxDiscount, Math.max(0, Number(value) || 0)));
		setError("discount", undefined);
	};

	/* ---------------- generate ---------------- */

	const generate = () => {
		const productErrors = validateProducts(products);
		const next: Errors = { ...validateCustomer(customer), ...productErrors };
		const dup = duplicateProductName(products);
		if (dup) next.duplicateProduct = dup;
		const discountError = validateDiscount(discount, discountType, totals.subtotal);
		if (discountError) next.discount = discountError;
		setErrors(next);

		if (hasErrors(next)) {
			const badQty = products.filter((p) => productErrors[`quantity-${p.id}`]).map((p) => String(p.name).trim()).filter(Boolean);
			setActionError(
				badQty.length
					? tr(lang, `Quantity cannot be zero. Please enter a valid quantity. Invalid products: ${badQty.join(", ")}.`, `मात्रा शून्य नहीं हो सकती। सही मात्रा डालें। इन उत्पादों में: ${badQty.join(", ")}।`)
					: tr(lang, "Please correct the highlighted fields.", "लाल निशान वाले खाने ठीक करें।"),
			);
			requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-shop-bill] [aria-invalid='true']")?.focus());
			return;
		}

		const bill: ShopBill = {
			...(editing ?? {}),
			id: editing?.id ?? newId(),
			invoiceNumber: editing?.invoiceNumber ?? generateInvoiceNumber(getShopBills(shopId)),
			createdAt: editing?.createdAt ?? new Date().toISOString(),
			shopDetails: editing?.shopDetails ?? shop,
			customer: { name: customer.name.trim(), mobile: customer.mobile.trim(), address: customer.address.trim() },
			products: products.map((p) => ({ id: p.id, name: String(p.name).trim(), quantity: Number(p.quantity), price: Number(p.price) || 0 })),
			subtotal: totals.subtotal,
			discount: totals.discount,
			discountType,
			discountValue: Number(discount) || 0,
			grandTotal: totals.grandTotal,
		};

		try {
			saveShopBill(shopId, bill);
		} catch (e) {
			setActionError(tr(lang, `Bill could not be saved: ${(e as Error).message}`, `बिल सेव नहीं हो पाया: ${(e as Error).message}`));
			return;
		}
		setActionError("");
		onSaved(bill, Boolean(editing));
		if (!editing) {
			// Ready for the next customer.
			setCustomer(emptyCustomer);
			setProducts([blankProduct()]);
			setDiscount(0);
			setDiscountType("fixed");
			setErrors({});
		}
	};

	/* ---------------- render ---------------- */

	const input =
		"h-12 w-full rounded-xl border bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#0A7BBF]/15 aria-[invalid=true]:border-red-400 border-slate-300 focus:border-[#0A7BBF]";
	const numberInput = `${input} text-right tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`;
	const err = (key: string) => errors[key] && <span className="mt-1 block text-xs font-medium text-red-600">{say(lang, errors[key])}</span>;

	return (
		<div data-shop-bill className="@container">
			<div className="grid items-start gap-5 @min-[70rem]:grid-cols-[minmax(0,1fr)_22rem]">
				<div className="space-y-5">
					{editing && (
						<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
							<p>
								<T en={<>Editing <b>{editing.invoiceNumber}</b>. Save changes to update this bill.</>} hi={<><b>{editing.invoiceNumber}</b> बदल रहे हैं। बदलाव सेव करें।</>} />
							</p>
							<button type="button" onClick={onCancelEdit} className="rounded-lg px-2 py-1 font-semibold hover:bg-amber-100">
								<T en="Cancel edit" hi="बदलाव रद्द करें" />
							</button>
						</div>
					)}

					{/* Step 1: customer */}
					<section className="@container rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
						<p className="text-xs font-semibold uppercase tracking-wide text-[#0A7BBF]">
							<T en="Step 1" hi="पहला कदम" />
						</p>
						<h3 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>
							<T en="Customer details" hi="ग्राहक की जानकारी" />
						</h3>
						<div className="mt-4 grid gap-4 @min-[32rem]:grid-cols-2">
							<label className="block">
								<span className="mb-1.5 block text-sm font-medium text-slate-700">
									<T en="Customer name" hi="ग्राहक का नाम" /> <b className="text-red-500">*</b>
								</span>
								<input value={customer.name} onChange={(e) => changeName(e.target.value)} placeholder={tr(lang, "Enter customer name", "ग्राहक का नाम डालें")} aria-invalid={Boolean(errors.name)} maxLength={120} className={input} />
								{err("name")}
							</label>
							<label className="block">
								<span className="mb-1.5 block text-sm font-medium text-slate-700">
									<T en="Mobile number" hi="मोबाइल नंबर" /> <b className="text-red-500">*</b>
								</span>
								<input
									type="tel"
									inputMode="numeric"
									maxLength={15}
									value={customer.mobile}
									onChange={(e) => changeMobile(e.target.value)}
									placeholder={tr(lang, "10-digit mobile number", "10 अंकों का मोबाइल नंबर")}
									aria-invalid={Boolean(errors.mobile)}
									className={input}
								/>
								{err("mobile")}
							</label>
							<label className="block @min-[32rem]:col-span-2">
								<span className="mb-1.5 block text-sm font-medium text-slate-700">
									<T en="Address" hi="पता" /> <span className="font-normal text-slate-400">(<T en="optional" hi="ज़रूरी नहीं" />)</span>
								</span>
								<textarea
									rows={2}
									value={customer.address}
									onChange={(e) => setCustomer((c) => ({ ...c, address: e.target.value }))}
									placeholder={tr(lang, "Enter address (optional)", "पता डालें (ज़रूरी नहीं)")}
									maxLength={300}
									className={`${input} h-auto resize-none py-3`}
								/>
							</label>
						</div>
					</section>

					{/* Step 2: products */}
					<section className="@container rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
						<div className="flex items-start justify-between gap-3">
							<div>
								<p className="text-xs font-semibold uppercase tracking-wide text-[#0A7BBF]">
									<T en="Step 2" hi="दूसरा कदम" />
								</p>
								<h3 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>
									<T en="Products" hi="उत्पाद" />
								</h3>
							</div>
							<button type="button" onClick={addProduct} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sky-50 px-3.5 text-sm font-semibold text-[#0A7BBF] ring-1 ring-sky-100 hover:bg-sky-100">
								<Icon name="plus" className="h-4 w-4" /> <T en="Add product" hi="उत्पाद जोड़ें" />
							</button>
						</div>
						{errors.products && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700" role="alert">{say(lang, errors.products)}</p>}
						{errors.duplicateProduct && (
							<p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700" role="alert">
								<T en={`${errors.duplicateProduct} product is already added to this bill.`} hi={`${errors.duplicateProduct} इस बिल में पहले से जुड़ा है।`} />
							</p>
						)}

						{/* Column titles (laptops) */}
						<div className="mt-4 hidden grid-cols-[minmax(12rem,1fr)_6rem_7.5rem_7rem_2.75rem] gap-3 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500 @min-[46rem]:grid">
							<span>
								<T en="Product name" hi="उत्पाद का नाम" />
							</span>
							<span className="text-right">
								<T en="Quantity" hi="मात्रा" />
							</span>
							<span className="text-right">
								<T en="Price / unit" hi="कीमत / यूनिट" />
							</span>
							<span className="text-right">
								<T en="Total" hi="कुल" />
							</span>
							<span />
						</div>
						<ul className="mt-3 space-y-3 @min-[46rem]:mt-2">
							{products.map((p, i) => (
								<li key={p.id} className="rounded-2xl border border-slate-200 p-3 @min-[46rem]:grid @min-[46rem]:grid-cols-[minmax(12rem,1fr)_6rem_7.5rem_7rem_2.75rem] @min-[46rem]:items-start @min-[46rem]:gap-3 @min-[46rem]:border-0 @min-[46rem]:p-0">
									<label className="block">
										<span className="mb-1 block text-xs font-medium text-slate-500 @min-[46rem]:sr-only">
											<T en={`Product ${i + 1}`} hi={`उत्पाद ${i + 1}`} />
										</span>
										<input
											id={`product-name-${p.id}`}
											value={p.name}
											onChange={(e) => changeProductName(p.id, e.target.value)}
											placeholder={tr(lang, "Product name", "उत्पाद का नाम")}
											aria-invalid={Boolean(errors[`name-${p.id}`])}
											maxLength={200}
											className={input}
										/>
										{err(`name-${p.id}`)}
									</label>
									<div className="mt-2 grid grid-cols-[1fr_1fr_auto] items-start gap-2 @min-[46rem]:contents">
										<label className="block">
											<span className="mb-1 block text-xs font-medium text-slate-500 @min-[46rem]:sr-only">
												<T en="Qty" hi="मात्रा" />
											</span>
											<input
												inputMode="decimal"
												value={p.quantity}
												onFocus={(e) => {
													e.target.select();
													clearZero(p.id, "quantity", p.quantity);
												}}
												onChange={(e) => changeNumber(p.id, "quantity", e.target.value)}
												onBlur={(e) => normalize(p.id, "quantity", e.target.value)}
												aria-invalid={Boolean(errors[`quantity-${p.id}`])}
												aria-label={tr(lang, `Quantity of ${p.name || `product ${i + 1}`}`, `${p.name || `उत्पाद ${i + 1}`} की मात्रा`)}
												className={numberInput}
											/>
											{err(`quantity-${p.id}`)}
										</label>
										<label className="block">
											<span className="mb-1 block text-xs font-medium text-slate-500 @min-[46rem]:sr-only">
												<T en="Price / unit (₹)" hi="कीमत / यूनिट (₹)" />
											</span>
											<input
												inputMode="decimal"
												value={p.price}
												onFocus={(e) => {
													e.target.select();
													clearZero(p.id, "price", p.price);
												}}
												onChange={(e) => changeNumber(p.id, "price", e.target.value)}
												onBlur={(e) => normalize(p.id, "price", e.target.value)}
												aria-invalid={Boolean(errors[`price-${p.id}`])}
												aria-label={tr(lang, `Price of ${p.name || `product ${i + 1}`}`, `${p.name || `उत्पाद ${i + 1}`} की कीमत`)}
												className={numberInput}
											/>
											{err(`price-${p.id}`)}
										</label>
										<p className="hidden h-12 items-center justify-end font-semibold tabular-nums text-slate-900 @min-[46rem]:flex">{formatINR(calculateProductTotal(p.quantity, p.price))}</p>
										<button
											type="button"
											onClick={() => removeProduct(p.id)}
											disabled={products.length === 1}
											aria-label={tr(lang, `Remove ${p.name || `product ${i + 1}`}`, `${p.name || `उत्पाद ${i + 1}`} हटाएँ`)}
											className="mt-5 flex h-12 w-11 items-center justify-center rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 @min-[46rem]:mt-0"
										>
											<Icon name="trash" className="h-5 w-5" />
										</button>
									</div>
									<p className="mt-2 flex justify-between text-sm text-slate-500 @min-[46rem]:hidden">
										<T en="Total" hi="कुल" /> <span className="font-semibold tabular-nums text-slate-900">{formatINR(calculateProductTotal(p.quantity, p.price))}</span>
									</p>
								</li>
							))}
						</ul>
					</section>
				</div>

				{/* Summary */}
				<aside className="@container rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6 @min-[70rem]:sticky @min-[70rem]:top-24">
					<p className="text-xs font-semibold uppercase tracking-wide text-[#0A7BBF]">
						<T en="Bill summary" hi="बिल का सारांश" />
					</p>
					<h3 className="font-semibold text-slate-900" style={{ fontSize: "1.125rem", lineHeight: 1.4 }}>
						<T en="Payment details" hi="भुगतान की जानकारी" />
					</h3>
					<div className="mt-4 grid gap-4 @min-[46rem]:grid-cols-2 @min-[46rem]:gap-8">
						<div>
							<dl className="space-y-2.5 text-sm">
								<div className="flex justify-between">
									<dt className="text-slate-500">
										<T en="Products" hi="उत्पाद" />
									</dt>
									<dd className="font-semibold tabular-nums text-slate-900">{named}</dd>
								</div>
								<div className="flex justify-between">
									<dt className="text-slate-500">
										<T en="Total quantity" hi="कुल मात्रा" />
									</dt>
									<dd className="font-semibold tabular-nums text-slate-900">{totals.totalQuantity}</dd>
								</div>
								<div className="flex justify-between">
									<dt className="text-slate-500">
										<T en="Subtotal" hi="सबटोटल" />
									</dt>
									<dd className="font-semibold tabular-nums text-slate-900">{formatINR(totals.subtotal)}</dd>
								</div>
							</dl>

							<div className="mt-4 border-t border-slate-100 pt-4">
								<span className="block text-sm font-medium text-slate-700">
									<T en="Discount" hi="छूट" />
								</span>
								<div className="mt-1.5 grid grid-cols-[1fr_7rem] gap-2">
									<select
										value={discountType}
										onChange={(e) => {
											setDiscountType(e.target.value as DiscountType);
											setDiscount(0);
											setError("discount", undefined);
										}}
										aria-label={tr(lang, "Discount type", "छूट का प्रकार")}
										className={`${input} pr-8`}
									>
										<option value="fixed">{tr(lang, "Fixed amount (₹)", "तय रकम (₹)")}</option>
										<option value="percentage">{tr(lang, "Percentage (%)", "प्रतिशत (%)")}</option>
									</select>
									<input
										inputMode="decimal"
										value={discount}
										onFocus={(e) => {
											e.target.select();
											if (Number(discount) === 0) setDiscount("");
										}}
										onChange={(e) => changeDiscount(e.target.value)}
										onBlur={() => discount === "" && setDiscount(0)}
										aria-label={discountType === "percentage" ? tr(lang, "Discount percentage", "छूट प्रतिशत") : tr(lang, "Fixed discount amount", "छूट की रकम")}
										aria-invalid={Boolean(errors.discount)}
										className={numberInput}
									/>
								</div>
								<p className="mt-1 text-xs text-slate-500">
									{discountType === "percentage" ? <T en="Maximum 100%" hi="ज़्यादा से ज़्यादा 100%" /> : <T en={`Maximum ${formatINR(totals.subtotal)}`} hi={`ज़्यादा से ज़्यादा ${formatINR(totals.subtotal)}`} />}
								</p>
								{err("discount")}
							</div>
						</div>

						<div className="flex flex-col justify-end">
							<div className="flex items-end justify-between rounded-2xl bg-slate-900 px-4 py-3.5 text-white">
								<span className="text-sm font-medium text-white/80">
									<T en="Grand total" hi="कुल रकम" />
								</span>
								<strong className="text-2xl font-bold tabular-nums" data-testid="shop-bill-grand-total">
									{formatINR(totals.grandTotal)}
								</strong>
							</div>

							{actionError && (
								<p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700" role="alert">
									{actionError}
								</p>
							)}

							<button
								type="button"
								onClick={generate}
								className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-linear-to-r from-[#0A7BBF] to-[#0E9EC4] text-base font-semibold text-white shadow-md shadow-sky-600/20 transition hover:brightness-105"
							>
								{editing ? <T en="Save changes" hi="बदलाव सेव करें" /> : <T en="Generate bill" hi="बिल बनाएँ" />}
							</button>
						</div>
					</div>
				</aside>
			</div>
		</div>
	);
}
