import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "About Us",
	description: "Learn about Jai Mata Di Enterprises - A trusted medical wholesale supplier in Katihar, Bihar. Founded by Mrs. Rani Kumari, serving 20+ medical shops with genuine pharmaceutical products.",
	alternates: { canonical: "/about" },
};

export default function AboutLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return children;
}

