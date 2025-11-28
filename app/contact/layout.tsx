import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Contact Us",
	description: "Contact Jai Mata Di Enterprises - Medical Wholesale Supplier in Katihar, Bihar. Call +91 87898 53926 or send us a message. We respond within 2 hours.",
	alternates: { canonical: "/contact" },
};

export default function ContactLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return children;
}

