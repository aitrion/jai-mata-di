/** Payment modes and labels, safe to use in the browser (no database code here). */
export const PAYMENT_MODES = ["cash", "upi", "bank", "cheque", "other"] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

export const PAYMENT_MODE_LABEL: Record<PaymentMode, string> = {
	cash: "Cash",
	upi: "UPI",
	bank: "Bank transfer",
	cheque: "Cheque",
	other: "Other",
};
