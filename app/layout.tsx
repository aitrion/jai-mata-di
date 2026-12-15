import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Noto_Sans_Devanagari, Poppins } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ToastProvider } from "@/components/microcopy/Toast";
import { SITE_URL } from "@/lib/site";
import { LANG_BOOT_SCRIPT } from "@/lib/i18n";
import { T } from "@/components/i18n/T";

const headingFont = Poppins({ subsets: ["latin"], variable: "--font-heading", weight: ["600","700","800"] });
const bodyFont = Inter({ subsets: ["latin"], variable: "--font-body", weight: ["400","500","600"] });
// Hindi (Devanagari) letters. Not preloaded: the browser fetches them only when Hindi text shows.
const hindiFont = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-hindi", weight: ["400", "500", "600", "700"], preload: false });
const headingHindiFont = Poppins({ subsets: ["devanagari"], variable: "--font-heading-hindi", weight: ["600", "700", "800"], preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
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
    url: SITE_URL,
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
    // suppressHydrationWarning: the language script below may set lang / data-lang before React loads.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply the saved language before the first paint (no English flash for Hindi readers). */}
        <script dangerouslySetInnerHTML={{ __html: LANG_BOOT_SCRIPT }} />
      </head>
      <body className={`${headingFont.variable} ${bodyFont.variable} ${hindiFont.variable} ${headingHindiFont.variable} antialiased`}>
        <a href="#main-content" className="skip-link"><T en="Skip to content" hi="मुख्य सामग्री पर जाएँ" /></a>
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
              url: SITE_URL,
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
