import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Terms & Conditions",
	description: "Terms and Conditions for Jai Mata Di Enterprises - Medical Wholesale Supplier in Katihar, Bihar. Read our terms of service, payment terms, delivery policies, and return policies.",
	alternates: { canonical: "/terms" },
};

export default function TermsLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return children;
}

