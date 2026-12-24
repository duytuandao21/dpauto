import { localPath } from "@/lib/public-paths";
import type { MetadataRoute } from "next";
import { publicArticles, publicContent, publicFeed } from "@/lib/public-cms";
import {
  siteAccessories,
  siteCatalog,
  siteCategoryPage,
  siteServices,
} from "@/lib/site-content";
import { promotionIndexable, sitePromotions } from "@/lib/promotions";

// Same expiry as the public pages: the feed may come from process memory (no tagged fetch).
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = process.env.NEXT_PUBLIC_SITE_URL;
  if (!origin) return [];
  const articles = await publicArticles(),
    content = await publicContent(),
    feed = await publicFeed(),
    services = siteServices(feed);
  // Category pages are listed once they have an article and are not hidden from Google.
  const categories = siteCatalog(feed)
    .categories.map((c) => siteCategoryPage(feed, c.slug))
    .filter((c) => c && !c.noindex);
  // SEO settings are keyed by the old "/services/<key>" path; map them to the public URL.
  const servicePath = new Map(
    services.map((s) => ["/services/" + s.key, "/dich-vu/" + s.slug]),
  );
  const hidden = new Set(
    content
      .filter((d) => !d.withdrawn && d.payload?.noindex)
      .map((d) =>
        d.kind === "NEWS"
          ? "/tin-tuc/" + d.key
          : d.kind === "SERVICE"
            ? "/dich-vu/" + (services.find((s) => s.key === d.key)?.slug || d.key)
          : d.kind === "SEO"
            ? servicePath.get(d.key) ||
              (d.key === "/services" ? "/dich-vu" : localPath(d.key))
            : d.key === "home.hero"
              ? "/"
              : localPath("/" + d.key),
      ),
  );
  for (const d of content)
    if (d.kind === "PAGE" && d.withdrawn && !d.key.startsWith("home."))
      hidden.add(localPath("/" + d.key));
  // Only articles carry a real "last changed" date.
  const changed = new Map(
    articles.map((a) => [
      `/tin-tuc/${a.slug}`,
      (a.updated || a.date).split("/").reverse().join("-"),
    ]),
  );
  return [
    "",
    "/dich-vu",
    "/thanh-qua",
    "/phu-kien",
    "/tin-tuc",
    "/khuyen-mai",
    "/gioi-thieu",
    "/lien-he",
    "/chinh-sach-bao-mat",
    "/dieu-khoan-dich-vu",
    ...services.map((s) => `/dich-vu/${s.slug}`),
    ...categories.map((c) => `/phu-kien/${c!.slug}`),
    ...siteAccessories(feed)
      .filter((a) => !a.noindex)
      .map((a) => `/phu-kien/${a.id}`),
    ...articles.map((a) => `/tin-tuc/${a.slug}`),
    ...sitePromotions(feed)
      .filter((p) => promotionIndexable(p))
      .map((p) => `/khuyen-mai/${p.slug}`),
  ]
    .filter((path) => !hidden.has(path || "/"))
    .map((path) => ({
      url: `${origin.replace(/\/$/, "")}${path}`,
      lastModified: changed.get(path) || undefined,
    }));
}
