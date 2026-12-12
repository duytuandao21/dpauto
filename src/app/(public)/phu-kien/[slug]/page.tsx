import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { accessories as builtIn } from "@/lib/accessories";
import { AccessoryDetail } from "@/components/pages/accessory-detail";
import {
  AccessoryCategory,
  categoryMetadata,
} from "@/components/pages/accessory-category";
import { WorkFinalCTA as FinalCTA } from "@/components/sections/our-work-motion";
import { publicFeed, publicMetadata } from "@/lib/public-cms";
import {
  siteAccessories,
  siteCatalog,
  siteCategoryPage,
} from "@/lib/site-content";
import { parseJsonLd } from "@/lib/service-seo";
import { productJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/json-ld";

// /phu-kien/<slug> is a category page or a product (categories first; the CMS keeps the two apart).
// Products added in the CMS have no built-in page, so unknown slugs are resolved per request.
export function generateStaticParams() {
  return builtIn.map((a) => ({ slug: a.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const feed = await publicFeed(),
    category = siteCategoryPage(feed, slug);
  if (category) return categoryMetadata(category);
  const product = siteAccessories(feed).find((a) => a.id === slug);
  // SEO saved in the product wins; older settings from the SEO page ("/phu-kien/<slug>") come next.
  const base = await publicMetadata("/phu-kien/" + slug, {
    title: product?.name,
    description: product?.description,
  });
  if (!product) return base;
  const title = product.seoTitle || base.title,
    description = product.seoDescription || base.description;
  const share =
    product.seoImage || (base.openGraph?.images ? undefined : product.images[0]);
  return {
    ...base,
    title,
    description,
    robots: {
      index:
        !product.noindex &&
        (typeof base.robots === "object" ? base.robots?.index !== false : true),
      follow: true,
    },
    openGraph: {
      ...base.openGraph,
      type: "website",
      title: title as string,
      description: description || undefined,
      url: "/phu-kien/" + product.id,
      ...(share ? { images: [share.media?.og || share.src] } : {}),
    },
    alternates: { canonical: "/phu-kien/" + product.id },
  };
}
export default async function AccessoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const feed = await publicFeed(),
    all = siteAccessories(feed),
    page = siteCategoryPage(feed, slug);
  if (page)
    return (
      <AccessoryCategory
        page={page}
        products={all.filter((p) => p.category === page.name)}
      />
    );
  const product = all.find((a) => a.id === slug);
  if (!product) notFound();
  const others = all.filter((a) => a.id !== slug),
    category = siteCatalog(feed).categories.find((c) => c.name === product.category);
  // Same category first, then same brand, up to four cards.
  const related = [
    ...others.filter((a) => a.category && a.category === product.category),
    ...others.filter(
      (a) =>
        a.brand && a.brand === product.brand && a.category !== product.category,
    ),
  ].slice(0, 4);
  // Admin-added blocks go next to the generated ones; invalid text (saved before checks) is skipped.
  const extra = parseJsonLd(product.seoSchema || "").blocks || [];
  return (
    <div className="home-page accessories-page accessory-detail-page" lang="vi">
      <JsonLd data={productJsonLd(product, category)} />
      {extra.map((block, i) => (
        <JsonLd key={i} data={block} />
      ))}
      <AccessoryDetail
        product={product}
        related={related}
        categoryHref={category && "/phu-kien/" + category.slug}
      />
      <FinalCTA vietnamese />
    </div>
  );
}
