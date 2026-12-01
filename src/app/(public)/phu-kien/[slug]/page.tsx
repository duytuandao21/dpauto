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
  return publicMetadata("/phu-kien/" + slug, {
    title: product?.name,
    description: product?.description,
  });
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
  return (
    <div className="home-page accessories-page accessory-detail-page" lang="vi">
      <AccessoryDetail
        product={product}
        related={related}
        categoryHref={category && "/phu-kien/" + category.slug}
      />
      <FinalCTA vietnamese />
    </div>
  );
}
