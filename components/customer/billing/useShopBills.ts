"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { getShopBills, subscribeShopBills, type ShopBill } from "@/lib/shopBilling";
import { createShopBillPdfCache, downloadFile, printShopBill, shareShopBill } from "@/lib/shopBillDocument";
import { tr, useLang } from "@/lib/i18n-client";

const NONE: ShopBill[] = [];

/** This shop's bills saved in this browser; updates when a bill is saved or deleted (also from another tab). */
export function useShopBills(shopId: string): ShopBill[] {
	return useSyncExternalStore(
		subscribeShopBills,
		() => getShopBills(shopId),
		() => NONE,
	);
}

export type BillAction = "download" | "share" | "print" | null;

/**
 * Download, print and WhatsApp for a bill. Pass the bill on screen as `preload` so its PDF is ready
 * before WhatsApp is tapped (phones only allow sharing right after a tap).
 */
export function useShopBillActions(preload: ShopBill | null, notify: (msg: string) => void) {
	const lang = useLang();
	const [pdfFor] = useState(createShopBillPdfCache);
	const [busy, setBusy] = useState<BillAction>(null);
	const preloadKey = preload ? JSON.stringify(preload) : "";

	useEffect(() => {
		if (!preloadKey) return;
		const t = setTimeout(() => pdfFor(JSON.parse(preloadKey)).catch(() => undefined), 400);
		return () => clearTimeout(t);
	}, [preloadKey, pdfFor]);

	const failed = (what: string, hi: string) => notify(tr(lang, what, hi));

	const download = async (bill: ShopBill) => {
		setBusy("download");
		try {
			downloadFile(await pdfFor(bill));
			notify(tr(lang, `${bill.invoiceNumber} PDF downloaded.`, `${bill.invoiceNumber} की PDF डाउनलोड हो गई।`));
		} catch {
			failed("PDF could not be downloaded. Please try again.", "PDF डाउनलोड नहीं हो पाई। कृपया फिर से कोशिश करें।");
		} finally {
			setBusy(null);
		}
	};

	const share = async (bill: ShopBill) => {
		setBusy("share");
		try {
			const result = await shareShopBill(await pdfFor(bill), bill);
			if (result === "shared") notify(tr(lang, `${bill.invoiceNumber} was shared.`, `${bill.invoiceNumber} भेज दिया गया।`));
			if (result === "retry") notify(tr(lang, "PDF is ready. Tap WhatsApp again to send it.", "PDF तैयार है। भेजने के लिए WhatsApp पर फिर से टैप करें।"));
			if (result === "downloaded")
				notify(tr(lang, "PDF downloaded. Attach it in the WhatsApp chat that just opened.", "PDF डाउनलोड हो गई। अभी खुली WhatsApp चैट में इसे अटैच करें।"));
		} catch {
			failed("Bill could not be shared. Please try again.", "बिल भेजा नहीं जा सका। कृपया फिर से कोशिश करें।");
		} finally {
			setBusy(null);
		}
	};

	const print = (bill: ShopBill) => {
		try {
			printShopBill(bill);
		} catch {
			failed("Bill could not be prepared for printing.", "बिल प्रिंट के लिए तैयार नहीं हो पाया।");
		}
	};

	return { busy, download, share, print };
}
