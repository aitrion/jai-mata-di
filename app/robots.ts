import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
	const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://jai-mata-di-enterprises.example.com";

	return {
		rules: [
			{
				userAgent: "*",
				allow: "/",
				disallow: [
					"/admin/*", // Disallow admin panel
					"/api/*", // Disallow API routes
					"/account/*", // Disallow account pages (optional, you may want to allow this)
				],
			},
			{
				userAgent: "Googlebot",
				allow: "/",
				disallow: [
					"/admin/*",
					"/api/*",
				],
			},
			{
				userAgent: "Bingbot",
				allow: "/",
				disallow: [
					"/admin/*",
					"/api/*",
				],
			},
		],
		sitemap: `${baseUrl}/sitemap.xml`,
		host: baseUrl,
	};
}

