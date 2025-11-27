import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ToastProvider } from "@/components/microcopy/Toast";

const headingFont = Poppins({ subsets: ["latin"], variable: "--font-heading", weight: ["600","700","800"] });
const bodyFont = Inter({ subsets: ["latin"], variable: "--font-body", weight: ["400","500","600"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://jai-mata-di-enterprises.example.com"),
  title: {
    default: "Jai Mata Di Enterprises",
    template: "%s | Jai Mata Di Enterprises",
  },
  description:
    "Medical wholesaler in Katihar, Bihar. Effective medicine. New stock every week. Call +91 87898 53926.",
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: "/logo.png", sizes: "32x32", type: "image/png" },
      { url: "/logo.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Jai Mata Di Enterprises",
    description:
      "Medical wholesaler in Katihar, Bihar. Effective medicine. New stock every week.",
    url: "https://jai-mata-di-enterprises.example.com",
    siteName: "Jai Mata Di Enterprises",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Jai Mata Di Enterprises - Logo",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jai Mata Di Enterprises",
    description:
      "Medical wholesaler in Katihar, Bihar. Effective medicine. New stock every week.",
    images: ["/logo.png"],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${headingFont.variable} ${bodyFont.variable} antialiased`}>
        <a href="#main-content" className="skip-link">Skip to content</a>
        {/* Analytics */}
        {process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ? (
          <Script
            src="https://plausible.io/js/script.js"
            data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
            strategy="afterInteractive"
          />
        ) : null}
        {process.env.NEXT_PUBLIC_GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}');
              `}
            </Script>
          </>
        ) : null}
        {/* JSON-LD Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Jai Mata Di Enterprises",
              url: "https://jai-mata-di-enterprises.example.com",
              telephone: "+91 87898 53926",
              vatID: "10GZAPK5843L1ZB",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Katihar",
                addressRegion: "Bihar",
                postalCode: "854104",
                addressCountry: "IN",
              },
              founder: {
                "@type": "Person",
                name: "Rani Kumari",
              },
              sameAs: [],
            }),
          }}
        />
        <ToastProvider>
          <Header />
          <main id="main-content" className="min-h-dvh" role="main">{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
