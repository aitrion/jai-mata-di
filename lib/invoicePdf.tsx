"use client";

import type { ComponentProps } from "react";
import BillPreview from "@/components/BillPreview";
import { formatINR, toWhatsAppNumber } from "@/lib/billing";

export type InvoiceData = ComponentProps<typeof BillPreview>["billData"];

/** A4 width at 96 dpi; the invoice is laid out at this width before capture. */
const A4_WIDTH_PX = 794;
const PAGE_W_MM = 210;
const PAGE_H_MM = 297;
const MARGIN_MM = 10;

export function invoiceFileName(bill: Pick<InvoiceData, "billNumber">): string {
	return `Invoice-${bill.billNumber || "draft"}.pdf`.replace(/[^\w.-]+/g, "-");
}

const isSafari = () => typeof navigator !== "undefined" && /^((?!chrome|chromium|android|crios|fxios).)*safari/i.test(navigator.userAgent);

/**
 * Builds an A4 PDF of the invoice, identical to the printed bill on any device:
 * the invoice is rendered off-screen at A4 width, captured, and placed on A4 pages
 * (long bills continue on extra pages, breaking between table rows).
 */
export async function createInvoicePdf(bill: InvoiceData): Promise<File> {
	const [{ createRoot }, { flushSync }, { toCanvas }, { jsPDF }] = await Promise.all([
		import("react-dom/client"),
		import("react-dom"),
		import("html-to-image"),
		import("jspdf"),
	]);

	const host = document.createElement("div");
	host.setAttribute("aria-hidden", "true");
	Object.assign(host.style, {
		position: "fixed",
		left: "-10000px",
		top: "0",
		width: `${A4_WIDTH_PX}px`,
		background: "#ffffff",
		pointerEvents: "none",
	});
	document.body.appendChild(host);
	const root = createRoot(host);

	try {
		flushSync(() => root.render(<BillPreview billData={bill} variant="pdf" />));
		const el = host.firstElementChild as HTMLElement;

		// Wait for the logo and web fonts so they appear in the capture.
		await Promise.all(
			Array.from(el.querySelectorAll("img")).map((img) =>
				img.complete && img.naturalWidth ? Promise.resolve() : img.decode().catch(() => undefined),
			),
		);
		await document.fonts?.ready;

		const options = { pixelRatio: 2, backgroundColor: "#ffffff", width: A4_WIDTH_PX, height: el.scrollHeight };
		if (isSafari()) await toCanvas(el, options); // Safari only paints images on the second pass
		const canvas = await toCanvas(el, options);

		// Places where a page may break: under each table row and each block.
		const scale = canvas.width / el.offsetWidth;
		const top = el.getBoundingClientRect().top;
		const breaks = Array.from(el.querySelectorAll("tr, section, [data-pdf-break]"))
			.map((n) => Math.round((n.getBoundingClientRect().bottom - top) * scale))
			.sort((a, b) => a - b);

		const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
		const contentW = PAGE_W_MM - MARGIN_MM * 2;
		const contentH = PAGE_H_MM - MARGIN_MM * 2;
		const pxPerMm = canvas.width / contentW;
		const pageHeightPx = Math.floor(contentH * pxPerMm);

		for (let y = 0, page = 0; y < canvas.height; page++) {
			let end = Math.min(y + pageHeightPx, canvas.height);
			if (end < canvas.height) {
				const candidates = breaks.filter((b) => b > y + pageHeightPx * 0.3 && b <= end);
				if (candidates.length) end = candidates[candidates.length - 1];
			}
			const sliceH = end - y;
			const slice = document.createElement("canvas");
			slice.width = canvas.width;
			slice.height = sliceH;
			const ctx = slice.getContext("2d")!;
			ctx.fillStyle = "#ffffff";
			ctx.fillRect(0, 0, slice.width, slice.height);
			ctx.drawImage(canvas, 0, y, canvas.width, sliceH, 0, 0, canvas.width, sliceH);

			if (page > 0) pdf.addPage();
			pdf.addImage(slice.toDataURL("image/jpeg", 0.92), "JPEG", MARGIN_MM, MARGIN_MM, contentW, sliceH / pxPerMm);
			y = end;
		}

		pdf.setProperties({ title: `Invoice ${bill.billNumber}`, subject: `Invoice for ${bill.customerName}`, author: "Jai Mata Di Enterprises" });
		return new File([pdf.output("blob")], invoiceFileName(bill), { type: "application/pdf" });
	} finally {
		root.unmount();
		host.remove();
	}
}

export function downloadFile(file: File) {
	const url = URL.createObjectURL(file);
	const a = document.createElement("a");
	a.href = url;
	a.download = file.name;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export type ShareResult = "shared" | "cancelled" | "downloaded" | "retry";

/**
 * Sends the PDF itself. Phones (and browsers that support file sharing) open the
 * share sheet with the PDF attached, where the user picks WhatsApp and the customer.
 * Elsewhere the PDF is downloaded and the customer's WhatsApp chat is opened so it
 * can be attached.
 */
export async function shareInvoicePdf(file: File, bill: InvoiceData): Promise<ShareResult> {
	const caption = `Invoice ${bill.billNumber} from Jai Mata Di Enterprises. Total ${formatINR(bill.total)}.`;

	if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
		try {
			await navigator.share({ files: [file], title: `Invoice ${bill.billNumber}`, text: caption });
			return "shared";
		} catch (e) {
			const name = (e as Error).name;
			if (name === "AbortError") return "cancelled";
			// The browser can refuse if preparing the PDF took too long after the tap.
			if (name === "NotAllowedError") return "retry";
			throw e;
		}
	}

	downloadFile(file);
	const phone = toWhatsAppNumber(bill.customerPhone || "");
	const text = encodeURIComponent(`${caption} Please find the invoice PDF attached.`);
	window.open(phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`, "_blank", "noopener");
	return "downloaded";
}

/**
 * Caches the PDF for the bill currently on screen so tapping "WhatsApp" can share
 * immediately (phones only allow sharing right after a tap).
 */
export function createPdfCache() {
	let key = "";
	let pending: Promise<File> | null = null;
	return {
		get(bill: InvoiceData): Promise<File> {
			const k = JSON.stringify(bill);
			if (k !== key || !pending) {
				key = k;
				pending = createInvoicePdf(bill).catch((e) => {
					pending = null;
					throw e;
				});
			}
			return pending;
		},
	};
}
