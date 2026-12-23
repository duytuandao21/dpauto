import type { Metadata } from "next";
import { ServicesBanner, ServicesList } from "@/components/sections/services";
import { WorkFinalCTA } from "@/components/sections/our-work-motion";
import { PageArticle } from "@/components/sections/page-article";
import { FAQ } from "@/components/sections/faq";
import { JsonLd } from "@/components/seo/json-ld";
import { faqJsonLd } from "@/lib/structured-data";
import { richToHtml, section } from "@/lib/site-content";
import { pageDefaults } from "@/lib/page-defaults";
import { publicFeed, publicMetadata } from "@/lib/public-cms";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { pageDefaultsFor } from "@/lib/page-seo";

// SEO settings saved in the admin stay keyed by the old path "/services".
export const generateMetadata = async (): Promise<Metadata> => ({
  ...(await publicMetadata("/services", pageDefaultsFor("/services"))),
  alternates: { canonical: "/dich-vu" },
});
export default async function ServicesPage() {
  const feed = await publicFeed();
  // Banner, article and FAQ are edited together (PAGE "services").
  const page = section(feed, "services", pageDefaults.services);
  const items = ((page?.items || []) as { title?: string; text?: string }[])
    .filter((f) => f.title && f.text)
    .map((f) => ({ question: f.title!, answer: f.text! }));
  return (
    <div className="services-page category-page">
      <PageJsonLd path="/services" />
      <ServicesBanner />
      <ServicesList />
      <PageArticle html={page?.body ? richToHtml(page.body, feed.assets) : ""} />
      {items.length > 0 && (
        <>
          <JsonLd data={faqJsonLd(items)} />
          <FAQ items={items} description="" />
        </>
      )}
      <WorkFinalCTA />
    </div>
  );
}
