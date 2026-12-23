import type { Metadata } from "next";
import { AccessoriesCatalog } from "@/components/sections/accessories";
import { LocationSection } from "@/components/sections/location";
import { WorkFinalCTA as FinalCTA } from "@/components/sections/our-work-motion";
import { FAQ } from "@/components/sections/faq";
import { publicFeed, publicMetadata } from "@/lib/public-cms";
import { pageDefaults } from "@/lib/page-defaults";
import {
  accessoryCards,
  richToHtml,
  section,
  siteAccessories,
  withImageWidths,
} from "@/lib/site-content";
import { faqJsonLd } from "@/lib/structured-data";
import { ReadMore } from "@/components/ui/read-more";
import { JsonLd } from "@/components/seo/json-ld";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { pageDefaultsFor } from "@/lib/page-seo";

export const generateMetadata = (): Promise<Metadata> =>
  publicMetadata("/phu-kien", pageDefaultsFor("/phu-kien"));
// Old ?danh-muc=<name> links are redirected by app/api/accessory-category (no searchParams here, so the page is cached).
export default async function AccessoriesPage() {
  const feed = await publicFeed();
  // The article and FAQ questions are edited together with the page heading (PAGE "phu-kien").
  const page = section(feed, "phu-kien", pageDefaults["phu-kien"]);
  const items = ((page?.items || []) as { title?: string; text?: string }[])
    .filter((f) => f.title && f.text)
    .map((f) => ({ question: f.title!, answer: f.text! }));
  const html = page?.body ? richToHtml(page.body, feed.assets) : "";
  // Reuses the homepage look: every accessories/section style is scoped to .home-page.
  return (
    <div className="home-page accessories-page category-page" lang="vi">
      <PageJsonLd path="/phu-kien" />
      <AccessoriesCatalog accessories={accessoryCards(siteAccessories(feed))} />
      {html && (
        // Same article block as the category pages.
        <section className="section category-article" id="gioi-thieu">
          <div className="container">
            <div className="article-body">
              <ReadMore
                html={withImageWidths(html)}
                className="rich-content"
                anchorId="gioi-thieu"
              />
            </div>
          </div>
        </section>
      )}
      {items.length > 0 && (
        <>
          <JsonLd data={faqJsonLd(items)} />
          <FAQ items={items} description="" />
        </>
      )}
      <LocationSection vietnamese />
      <FinalCTA vietnamese />
    </div>
  );
}
