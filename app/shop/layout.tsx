import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Shop - Product Catalog",
	description: "Browse our extensive collection of genuine medical supplies, pharmaceuticals, and healthcare products. All products sourced directly from verified manufacturers. Jai Mata Di Enterprises.",
	alternates: { canonical: "/shop" },
};

export default function ShopLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return children;
}

