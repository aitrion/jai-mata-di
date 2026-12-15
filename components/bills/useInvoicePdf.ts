"use client";

import { useEffect, useState } from "react";
import { InvoiceData, createPdfCache, downloadFile, shareInvoicePdf } from "@/lib/invoicePdf";
import { tr, useLang } from "@/lib/i18n-client";

type Busy = "share" | "download" | null;

/**
 * PDF actions for an invoice. Pass the bill that is on screen as `preload` so its PDF
 * is prepared in the background and the WhatsApp share sheet opens instantly on tap.
 */
export function useInvoicePdf(preload: InvoiceData | null, notify: (msg: string) => void) {
	const [cache] = useState(createPdfCache);
	const [busy, setBusy] = useState<Busy>(null);
	const lang = useLang();
	const failed = () => notify(tr(lang, "Couldn't create the PDF. Please try again.", "PDF नहीं बन पाई। कृपया फिर से कोशिश करें।"));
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
			if (result === "retry") notify(tr(lang, "PDF is ready. Tap WhatsApp again to send it.", "PDF तैयार है। भेजने के लिए WhatsApp पर फिर से टैप करें।"));
			if (result === "downloaded") notify(tr(lang, "PDF downloaded. Attach it in the WhatsApp chat that just opened.", "PDF डाउनलोड हो गई। अभी खुली WhatsApp चैट में इसे अटैच करें।"));
		} catch {
			failed();
		} finally {
			setBusy(null);
		}
	};

	const download = async (bill: InvoiceData) => {
		setBusy("download");
		try {
			downloadFile(await cache.get(bill));
		} catch {
			failed();
		} finally {
			setBusy(null);
		}
	};

	return { busy, share, download };
}
