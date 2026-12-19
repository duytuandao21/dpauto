import type { Metadata } from "next";
import { AccessoriesCatalog } from "@/components/sections/accessories";
import { FAQ } from "@/components/sections/faq";
import { LocationSection } from "@/components/sections/location";
import { WorkFinalCTA as FinalCTA } from "@/components/sections/our-work-motion";
import { Photo } from "@/components/ui/photo";
import { JsonLd } from "@/components/seo/json-ld";
import { ReadMore } from "@/components/ui/read-more";
import { defaultSeoTitle, parseJsonLd } from "@/lib/service-seo";
import { categoryJsonLd } from "@/lib/structured-data";
import {
  withImageWidths,
  type SiteAccessory,
  type SiteCategoryPage,
} from "@/lib/site-content";

export function categoryMetadata(page: SiteCategoryPage): Metadata {
  const title = page.seoTitle || defaultSeoTitle(page.name),
    description = page.seoDescription || page.intro || undefined,
    share = page.seoImage || page.banner,
    path = "/phu-kien/" + page.slug;
  return {
    title,
    description,
    // Stays out of Google until the category has its article (or while the admin hides it).
    robots: { index: !page.noindex, follow: true },
    openGraph: {
      type: "website",
      title,
      description,
      url: path,
      ...(share ? { images: [share.media?.og || share.src] } : {}),
    },
    // Brand/search filters (?thuong-hieu=…) are the same page for Google.
    alternates: { canonical: path },
  };
}

/** One accessory category: banner, its products with filters, then the article and FAQ. */
export function AccessoryCategory({
  page,
  products,
  cards,
}: {
  page: SiteCategoryPage;
  products: SiteAccessory[];
  /** Every product (list fields only): the catalogue counts other categories too. */
  cards: SiteAccessory[];
}) {
  // Admin-added blocks go next to the generated ones; invalid text (saved before checks) is skipped.
  const extra = parseJsonLd(page.seoSchema || "").blocks || [];
  return (
    <div className="home-page accessories-page category-page" lang="vi">
      <JsonLd data={categoryJsonLd(page, products)} />
      {extra.map((block, i) => (
        <JsonLd key={i} data={block} />
      ))}
      {page.banner && (
        <section className="container category-banner">
          <div className="category-banner-image">
            <Photo {...page.banner} priority sizes="(max-width: 809px) 100vw, 1280px" />
          </div>
        </section>
      )}
      {/* Keyed so moving between categories starts from fresh filters. */}
      <AccessoriesCatalog key={page.slug} accessories={cards} current={{ name: page.name, heading: page.heading, intro: page.intro }} />
      {page.html && (
        <section className="section category-article" id="gioi-thieu">
          {/* As wide as the product list; long articles start collapsed like the product page. */}
          <div className="container">
            <div className="article-body">
              <ReadMore
                html={withImageWidths(page.html)}
                className="rich-content"
                anchorId="gioi-thieu"
              />
            </div>
          </div>
        </section>
      )}
      {page.faq.length > 0 && <FAQ items={page.faq} description="" />}
      <LocationSection vietnamese />
      <FinalCTA vietnamese />
    </div>
  );
}
