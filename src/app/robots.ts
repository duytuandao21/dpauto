import type { MetadataRoute } from "next";
import { headers } from "next/headers";

// Only the official domain (NEXT_PUBLIC_SITE_URL) is open to crawlers; any other host serving
// the same site (old domain, IP, localhost) stays blocked so Google sees no duplicate.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const h = await headers(),
    host = (h.get("x-forwarded-host") || h.get("host") || "").split(",")[0].trim();
  if (!site || host.toLowerCase() !== new URL(site).host.toLowerCase())
    return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Staff areas and API: behind login, nothing for search.
      disallow: ["/admin", "/co-van", "/dieu-hanh", "/api/"],
    },
    sitemap: site + "/sitemap.xml",
  };
}
