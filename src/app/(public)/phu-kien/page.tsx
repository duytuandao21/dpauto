import type { Metadata } from "next";
import { AccessoriesCatalog } from "@/components/sections/accessories";
import { LocationSection } from "@/components/sections/location";
import { WorkFinalCTA as FinalCTA } from "@/components/sections/our-work-motion";
import { FAQ } from "@/components/sections/faq";
import { publicFeed, publicMetadata } from "@/lib/public-cms";
import { pageDefaults } from "@/lib/page-defaults";
import { accessoryCards, section, siteAccessories } from "@/lib/site-content";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { pageDefaultsFor } from "@/lib/page-seo";

export const generateMetadata = (): Promise<Metadata> =>
  publicMetadata("/phu-kien", pageDefaultsFor("/phu-kien"));
// Old ?danh-muc=<name> links are redirected by app/api/accessory-category (no searchParams here, so the page is cached).
export default async function AccessoriesPage() {
  const feed = await publicFeed();
  // FAQ questions are edited together with the page heading (PAGE "phu-kien").
  const page = section(feed, "phu-kien", pageDefaults["phu-kien"]);
  const items = ((page?.items || []) as { title?: string; text?: string }[])
    .filter((f) => f.title && f.text)
    .map((f) => ({ question: f.title!, answer: f.text! }));
  // Reuses the homepage look: every accessories/section style is scoped to .home-page.
  return (
    <div className="home-page accessories-page" lang="vi">
      <PageJsonLd path="/phu-kien" />
      <AccessoriesCatalog accessories={accessoryCards(siteAccessories(feed))} />
      {items.length > 0 && (
        <FAQ items={items} description="" />
      )}
      <LocationSection vietnamese />
      <FinalCTA vietnamese />
    </div>
  );
}
