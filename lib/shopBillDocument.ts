"use client";

/**
 * The printed bill of "Make bills", laid out like Billing_System's: a CUSTOMER COPY and a SHOP COPY.
 *
 * - Short bill: both copies on one A4 page, one in each half, with a dashed cutting line between.
 * - Longer bill: each copy on its own page(s); rows move to the next page under a repeated header
 *   ("CUSTOMER COPY - CONTINUED"), and the totals get a page of their own ("- SUMMARY") if needed.
 *
 * The same pages are used for the on-screen preview, the PDF (captured from the page, so Hindi
 * names come out right) and printing (a hidden frame holding just the bill), so all three match.
 */
import { downloadFile } from "./invoicePdf";
import { formatINR, toWhatsAppNumber } from "./billing";
import { calculateProductTotal, formatBillDate, type ShopBill } from "./shopBilling";

export const COPY_LABELS = ["CUSTOMER COPY", "SHOP COPY"] as const;

const PAGE_W = 210; // mm
const PAGE_H = 297;
const MARGIN = 12;
const HALF_H = PAGE_H / 2;
/** Room kept free under a short copy, so it never touches the cutting line. */
const SHORT_BUFFER = 3;
/** Space kept under a row that isn't the last one (as Billing_System). */
const ROW_RESERVE = 4;

/* ---------------------------------- styles ---------------------------------- */

/** Everything is scoped to .sbdoc so the site's own styles can't change the bill (and the other way round). */
export const SHOP_BILL_CSS = `
.sbdoc, .sbdoc * { box-sizing: border-box; }
.sbdoc { color: #172033; font-family: Helvetica, Arial, sans-serif; font-size: 8pt; line-height: 4.5mm; background: #ffffff; text-align: left; }
.sbdoc .sb-page { position: relative; width: 210mm; height: 297mm; overflow: hidden; background: #ffffff; }
.sbdoc .sb-half { position: relative; height: 148.5mm; overflow: hidden; }
.sbdoc .sb-half + .sb-half::before { content: ""; position: absolute; top: 0; left: 12mm; right: 12mm; border-top: 1px dashed #7b8494; }
.sbdoc .sb-copy { position: relative; display: flow-root; padding: 0 12mm; }
.sbdoc .sb-full .sb-copy { padding: 12mm; }
.sbdoc .sb-label { position: absolute; right: 12mm; top: 2mm; margin: 0; font-size: 9pt; line-height: 4.5mm; font-weight: 700; letter-spacing: 0; }
.sbdoc .sb-full .sb-label { top: 14mm; }
.sbdoc .sb-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 7%; margin: 9mm 0 0; padding: 0 0 5mm; border-bottom: 1px solid #172033; }
.sbdoc .sb-shop { width: 53%; min-width: 0; overflow-wrap: anywhere; }
.sbdoc .sb-shop-name { margin: 0; font-size: 13pt; line-height: 5mm; font-weight: 700; color: #172033; }
.sbdoc .sb-shop p { margin: 0; font-size: 8pt; line-height: 4.5mm; }
.sbdoc .sb-shop .sb-first { margin-top: 4mm; }
.sbdoc .sb-meta { display: grid; width: 40%; text-align: right; overflow-wrap: anywhere; font-size: 8pt; line-height: 4.5mm; }
.sbdoc .sb-meta strong { font-weight: 700; }
.sbdoc .sb-customer { margin: 2mm 0 6mm; font-size: 8pt; line-height: 4.5mm; overflow-wrap: anywhere; }
.sbdoc .sb-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 8pt; margin: 0; }
.sbdoc .sb-table th, .sbdoc .sb-table td { border: 0; border-bottom: 1px solid #dfe4ec; padding: 1.25mm 0; text-align: right; vertical-align: middle; line-height: 4.5mm; overflow-wrap: anywhere; color: #172033; background: none; font-size: 8pt; font-weight: 400; }
.sbdoc .sb-table th:first-child, .sbdoc .sb-table td:first-child { width: 47%; padding-left: 2mm; text-align: left; }
.sbdoc .sb-table th:nth-child(2), .sbdoc .sb-table td:nth-child(2) { width: 18%; }
.sbdoc .sb-table th:nth-child(3), .sbdoc .sb-table td:nth-child(3) { width: 18%; }
.sbdoc .sb-table th:last-child, .sbdoc .sb-table td:last-child { width: 17%; padding-right: 2mm; }
.sbdoc .sb-table th { height: 7mm; padding-top: 0; padding-bottom: 0; background: #f5f7fb; font-weight: 700; border-bottom-color: #bec6d2; }
.sbdoc .sb-table .sb-gap td { height: 2mm; padding: 0; border: 0; }
.sbdoc .sb-totals { width: 60mm; margin: 5mm 0 0 auto; padding-left: 2mm; }
.sbdoc .sb-totals div { display: flex; justify-content: space-between; gap: 4mm; padding: 0; line-height: 5mm; font-size: 8pt; }
.sbdoc .sb-totals .sb-grand { margin-top: 1mm; border-top: 1px solid #172033; font-size: 10pt; font-weight: 700; line-height: 6mm; }
`;

/* ---------------------------------- markup ---------------------------------- */

const esc = (value: unknown) =>
	String(value ?? "").replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]!);

const money = (n: number) => esc(formatINR(n));

function rowHtml(p: ShopBill["products"][number]) {
	return `<tr><td>${esc(p.name)}</td><td>${esc(p.quantity)}</td><td>${money(Number(p.price) || 0)}</td><td>${money(calculateProductTotal(p.quantity, p.price))}</td></tr>`;
}

function totalsHtml(bill: ShopBill) {
	const pct = bill.discountType === "percentage" ? ` (${esc(bill.discountValue || 0)}%)` : "";
	return `<div class="sb-totals">
<div><span>Subtotal</span><strong>${money(bill.subtotal)}</strong></div>
<div><span>Discount${pct}</span><strong>${money(bill.discount)}</strong></div>
<div class="sb-grand"><span>Grand Total</span><strong>${money(bill.grandTotal)}</strong></div>
</div>`;
}

/** One copy: label, shop, invoice number and date, customer, the given rows, and the totals if asked. */
function copyHtml(bill: ShopBill, label: string, rows: ShopBill["products"], withTotals: boolean) {
	const shop = bill.shopDetails;
	const shopLines = [
		shop.shopAddress ? esc(shop.shopAddress) : "",
		shop.shopMobile ? `Mobile: ${esc(shop.shopMobile)}` : "",
		shop.shopEmail ? `Email: ${esc(shop.shopEmail)}` : "",
		shop.gstNumber ? `GST: ${esc(shop.gstNumber)}` : "",
	].filter(Boolean);
	const customer = [`Customer: ${esc(bill.customer.name)}`, `Mobile: ${esc(bill.customer.mobile)}`, bill.customer.address ? `Address: ${esc(bill.customer.address)}` : ""]
		.filter(Boolean)
		.join("<br>");
	return `<div class="sb-copy">
<p class="sb-label">${esc(label)}</p>
<div class="sb-head">
<div class="sb-shop"><p class="sb-shop-name">${esc(shop.shopName || "My Shop")}</p>${shopLines.map((l, i) => `<p${i === 0 ? ' class="sb-first"' : ""}>${l}</p>`).join("")}</div>
<div class="sb-meta"><strong>${esc(bill.invoiceNumber)}</strong><span>${esc(formatBillDate(bill.createdAt))}</span></div>
</div>
<div class="sb-customer">${customer}</div>
<table class="sb-table"><thead><tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr><tr class="sb-gap"><td colspan="4"></td></tr></thead>
<tbody>${rows.map(rowHtml).join("")}</tbody></table>
${withTotals ? totalsHtml(bill) : ""}
</div>`;
}

/* -------------------------------- page layout -------------------------------- */

type Measure = { top: number; rows: number[]; totals: number };

/** Heights in mm of a copy's top part (label to table header), each row, and the totals. */
function measure(bill: ShopBill): Measure {
	const host = document.createElement("div");
	host.className = "sbdoc";
	host.setAttribute("aria-hidden", "true");
	Object.assign(host.style, { position: "fixed", left: "-10000px", top: "0", width: `${PAGE_W}mm`, pointerEvents: "none" });
	host.innerHTML = `<style>${SHOP_BILL_CSS}</style><div class="sb-page sb-full" style="height:auto">${copyHtml(bill, COPY_LABELS[0], bill.products, true)}</div>`;
	document.body.appendChild(host);
	try {
		const page = host.querySelector<HTMLElement>(".sb-page")!;
		const mm = page.getBoundingClientRect().width / PAGE_W;
		const copyTop = host.querySelector(".sb-copy")!.getBoundingClientRect().top;
		const theadBottom = host.querySelector("thead")!.getBoundingClientRect().bottom;
		const tableBottom = host.querySelector("table")!.getBoundingClientRect().bottom;
		const totalsBottom = host.querySelector(".sb-totals")!.getBoundingClientRect().bottom;
		return {
			top: (theadBottom - copyTop) / mm,
			rows: Array.from(host.querySelectorAll("tbody tr")).map((r) => r.getBoundingClientRect().height / mm),
			totals: (totalsBottom - tableBottom) / mm,
		};
	} finally {
		host.remove();
	}
}

/** Splits one copy over full A4 pages, the way Billing_System does. */
function fullPages(bill: ShopBill, label: string, m: Measure): string[] {
	const bottom = PAGE_H - MARGIN;
	const pages: { label: string; rows: ShopBill["products"]; totals: boolean }[] = [];
	let cur = { label, rows: [] as ShopBill["products"], totals: false };
	let y = m.top;
	bill.products.forEach((p, i) => {
		const h = m.rows[i] ?? 7;
		const reserve = i === bill.products.length - 1 ? m.totals : ROW_RESERVE;
		if (y + h + reserve > bottom && cur.rows.length) {
			pages.push(cur);
			cur = { label: `${label} - CONTINUED`, rows: [], totals: false };
			y = m.top;
		}
		cur.rows.push(p);
		y += h;
	});
	if (y + m.totals > bottom) {
		pages.push(cur);
		cur = { label: `${label} - SUMMARY`, rows: [], totals: false };
	}
	cur.totals = true;
	pages.push(cur);
	return pages.map((pg) => `<div class="sb-page sb-full">${copyHtml(bill, pg.label, pg.rows, pg.totals)}</div>`);
}

/** The bill as A4 pages of HTML (each a .sb-page). Needs the browser, to measure the text. */
export function shopBillPages(bill: ShopBill): string[] {
	const m = measure(bill);
	const shortHeight = m.top - MARGIN + m.rows.reduce((s, h) => s + h, 0) + m.totals;
	if (shortHeight <= HALF_H - SHORT_BUFFER) {
		const half = (label: string) => `<div class="sb-half">${copyHtml(bill, label, bill.products, true)}</div>`;
		return [`<div class="sb-page sb-short">${COPY_LABELS.map(half).join("")}</div>`];
	}
	return COPY_LABELS.flatMap((label) => fullPages(bill, label, m));
}

/* ------------------------------------ PDF ------------------------------------ */

export const shopBillFileName = (bill: Pick<ShopBill, "invoiceNumber">) => `${String(bill.invoiceNumber || "bill").replace(/[^\w.-]/g, "_")}.pdf`;

const isSafari = () => typeof navigator !== "undefined" && /^((?!chrome|chromium|android|crios|fxios).)*safari/i.test(navigator.userAgent);

/** A4 PDF of the bill: each page is drawn exactly as it shows on screen and in print. */
export async function createShopBillPdf(bill: ShopBill): Promise<File> {
	const [{ toCanvas }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
	const host = document.createElement("div");
	host.className = "sbdoc";
	host.setAttribute("aria-hidden", "true");
	Object.assign(host.style, { position: "fixed", left: "-10000px", top: "0", width: `${PAGE_W}mm`, pointerEvents: "none" });
	host.innerHTML = `<style>${SHOP_BILL_CSS}</style>${shopBillPages(bill).join("")}`;
	document.body.appendChild(host);
	try {
		await document.fonts?.ready;
		const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
		const pages = Array.from(host.querySelectorAll<HTMLElement>(".sb-page"));
		for (const [i, page] of pages.entries()) {
			const options = { pixelRatio: 2, backgroundColor: "#ffffff" };
			if (isSafari()) await toCanvas(page, options); // Safari paints fonts and images on the second pass
			const canvas = await toCanvas(page, options);
			if (i > 0) pdf.addPage("a4", "portrait");
			pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, PAGE_W, PAGE_H);
		}
		pdf.setProperties({ title: `Bill ${bill.invoiceNumber}`, subject: `Bill for ${bill.customer.name}`, author: bill.shopDetails.shopName });
		return new File([pdf.output("blob")], shopBillFileName(bill), { type: "application/pdf" });
	} finally {
		host.remove();
	}
}

/** Keeps the PDF of the bill on screen ready, so WhatsApp can open the moment it is tapped (phones require that). */
export function createShopBillPdfCache() {
	let key = "";
	let pending: Promise<File> | null = null;
	return (bill: ShopBill): Promise<File> => {
		const k = JSON.stringify(bill);
		if (k !== key || !pending) {
			key = k;
			pending = createShopBillPdf(bill).catch((e) => {
				pending = null;
				throw e;
			});
		}
		return pending;
	};
}

/* ------------------------------- print / share ------------------------------- */

/** Prints just the bill (both copies) from a hidden frame, so the rest of the page isn't printed. */
export function printShopBill(bill: ShopBill): void {
	const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(bill.invoiceNumber)}</title><style>
@page { size: A4 portrait; margin: 0; }
html, body { margin: 0; padding: 0; }
${SHOP_BILL_CSS}
.sbdoc .sb-page { break-after: page; page-break-after: always; }
.sbdoc .sb-page:last-child { break-after: auto; page-break-after: auto; }
</style></head><body class="sbdoc">${shopBillPages(bill).join("")}</body></html>`;

	const frame = document.createElement("iframe");
	frame.setAttribute("aria-hidden", "true");
	frame.title = `Print ${bill.invoiceNumber}`;
	Object.assign(frame.style, { position: "fixed", right: "0", bottom: "0", width: "0", height: "0", border: "0", visibility: "hidden" });
	const cleanup = () => setTimeout(() => frame.remove(), 1000);
	frame.onload = () => {
		const win = frame.contentWindow;
		if (!win) return cleanup();
		win.addEventListener("afterprint", cleanup, { once: true });
		setTimeout(cleanup, 120_000); // in case the browser never reports the end of printing
		win.focus();
		win.print();
	};
	frame.srcdoc = html;
	document.body.appendChild(frame);
}

export type ShareResult = "shared" | "cancelled" | "downloaded" | "retry";

/** Phones: the share sheet with the PDF attached (pick WhatsApp). Elsewhere: download it and open the customer's WhatsApp chat. */
export async function shareShopBill(file: File, bill: ShopBill): Promise<ShareResult> {
	const caption = `Bill ${bill.invoiceNumber} from ${bill.shopDetails.shopName}. Grand total ${formatINR(bill.grandTotal)}.`;
	if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
		try {
			await navigator.share({ files: [file], title: `Bill ${bill.invoiceNumber}`, text: caption });
			return "shared";
		} catch (e) {
			const name = (e as Error).name;
			if (name === "AbortError") return "cancelled";
			if (name === "NotAllowedError") return "retry"; // the PDF took too long after the tap
			throw e;
		}
	}
	downloadFile(file);
	const phone = toWhatsAppNumber(bill.customer.mobile || "");
	const text = encodeURIComponent(`${caption} Please find the bill PDF attached.`);
	window.open(phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`, "_blank", "noopener");
	return "downloaded";
}

export { downloadFile };
