import type { Metadata } from "next";
import { PromotionsPage } from "@/components/pages/promotions";
import { publicFeed, publicMetadata } from "@/lib/public-cms";
import { pageDefaults } from "@/lib/page-defaults";
import { sitePromotions } from "@/lib/promotions";
import { documentFor, image } from "@/lib/site-content";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { pageDefaultsFor } from "@/lib/page-seo";

export async function generateMetadata(): Promise<Metadata> {
  const base = await publicMetadata("/khuyen-mai", pageDefaultsFor("/khuyen-mai"));
  return { ...base, alternates: { canonical: "/khuyen-mai" } };
}
export default async function Page() {
  const feed = await publicFeed(),
    p = documentFor(feed, "PAGE", "khuyen-mai") || {},
    d = pageDefaults["khuyen-mai"];
  return (
    <>
      <PageJsonLd path="/khuyen-mai" />
      <PromotionsPage
        page={{
          title: p.title || d.title,
          description: p.description ?? d.description,
          banner: image(p.image, feed.assets),
        }}
        promotions={sitePromotions(feed)}
      />
    </>
  );
}
