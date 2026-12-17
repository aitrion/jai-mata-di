/**
 * The business details printed at the top of every bill (the seller). The admin edits them on
 * Settings; each new bill keeps a copy of them, so an old bill never changes when they do.
 * Safe to use in the browser (no database code here).
 */
export type BusinessProfile = {
	name: string;
	/** Line under the name, e.g. "Medical Wholesaler". */
	tagline: string;
	/** Proprietor's name ("Prop. …" on the bill). */
	proprietor: string;
	address: string;
	phone: string;
	/** Optional: printed on the bill when set. */
	email: string;
	gstin: string;
};

/** What bills printed before Settings existed; also used until the admin saves Settings. */
export const DEFAULT_BUSINESS: BusinessProfile = {
	name: "Jai Mata Di Enterprises",
	tagline: "Medical Wholesaler",
	proprietor: "Rani Kumari",
	address: "Katihar, Bihar (854104)",
	phone: "+91 87898 53926",
	email: "",
	gstin: "10GZAPK5843L1ZB",
};

/** A bill's seller: its saved copy, or (bills made before copies were kept) the original details. */
export function billSeller(seller?: Partial<BusinessProfile> | null): BusinessProfile {
	return { ...DEFAULT_BUSINESS, ...(seller ?? {}) };
}
