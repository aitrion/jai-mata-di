/**
 * The public address of the site, used for SEO tags, the sitemap and robots.txt.
 * Set NEXT_PUBLIC_SITE_URL once you have a custom domain; until then Netlify's own
 * URL (which Netlify provides as the URL variable) is used automatically.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000").replace(/\/+$/, "");
