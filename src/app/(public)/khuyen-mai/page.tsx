import type { Metadata } from "next";
import { PromotionsPage } from "@/components/pages/promotions";
import { publicFeed, publicMetadata } from "@/lib/public-cms";
import { pageDefaults } from "@/lib/page-defaults";
import { sitePromotions } from "@/lib/promotions";
import { documentFor, image } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  const base = await publicMetadata("/khuyen-mai", {
    title: "Khuyến mãi chăm sóc ô tô",
    description: pageDefaults["khuyen-mai"].description,
  });
  return { ...base, alternates: { canonical: "/khuyen-mai" } };
}
export default async function Page() {
  const feed = await publicFeed(),
    p = documentFor(feed, "PAGE", "khuyen-mai") || {},
    d = pageDefaults["khuyen-mai"];
  return (
    <PromotionsPage
      page={{
        title: p.title || d.title,
        description: p.description ?? d.description,
        banner: image(p.image, feed.assets),
      }}
      promotions={sitePromotions(feed)}
    />
  );
}
