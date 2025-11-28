import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Frequently Asked Questions (FAQ)",
	description: "Frequently asked questions about Jai Mata Di Enterprises - Medical Wholesale Supplier. Find answers about products, orders, shipping, payments, and more.",
	alternates: { canonical: "/faq" },
};

export default function FAQLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return children;
}

