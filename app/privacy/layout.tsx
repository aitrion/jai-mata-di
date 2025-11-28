import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Privacy Policy",
	description: "Privacy Policy for Jai Mata Di Enterprises - Medical Wholesale Supplier. Learn how we collect, use, and protect your personal information and data privacy.",
	alternates: { canonical: "/privacy" },
};

export default function PrivacyLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return children;
}

