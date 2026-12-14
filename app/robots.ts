import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
	const baseUrl = SITE_URL;

	return {
		rules: [
			{
				userAgent: "*",
				allow: "/",
				disallow: [
					"/admin/*", // Disallow admin panel
					"/api/*", // Disallow API routes
					"/account/*", // Disallow account pages (optional, you may want to allow this)
					"/dashboard", // Customer dashboard (private)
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

