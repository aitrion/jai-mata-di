"use client";

import { useEffect, useState } from "react";
import { InvoiceData, createPdfCache, downloadFile, shareInvoicePdf } from "@/lib/invoicePdf";

type Busy = "share" | "download" | null;

/**
 * PDF actions for an invoice. Pass the bill that is on screen as `preload` so its PDF
 * is prepared in the background and the WhatsApp share sheet opens instantly on tap.
 */
export function useInvoicePdf(preload: InvoiceData | null, notify: (msg: string) => void) {
	const [cache] = useState(createPdfCache);
	const [busy, setBusy] = useState<Busy>(null);
	const preloadKey = preload ? JSON.stringify(preload) : "";

	useEffect(() => {
		if (!preloadKey) return;
		const t = setTimeout(() => cache.get(JSON.parse(preloadKey)).catch(() => undefined), 400);
		return () => clearTimeout(t);
	}, [preloadKey, cache]);

	const share = async (bill: InvoiceData) => {
		setBusy("share");
		try {
			const file = await cache.get(bill);
			const result = await shareInvoicePdf(file, bill);
			if (result === "retry") notify("PDF is ready. Tap WhatsApp again to send it.");
			if (result === "downloaded") notify("PDF downloaded. Attach it in the WhatsApp chat that just opened.");
		} catch {
			notify("Couldn't create the PDF. Please try again.");
		} finally {
			setBusy(null);
		}
	};

	const download = async (bill: InvoiceData) => {
		setBusy("download");
		try {
			downloadFile(await cache.get(bill));
		} catch {
			notify("Couldn't create the PDF. Please try again.");
		} finally {
			setBusy(null);
		}
	};

	return { busy, share, download };
}
