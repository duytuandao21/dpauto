import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PromotionDetail, promotionMetadata } from "@/components/pages/promotions";
import { publicFeed } from "@/lib/public-cms";
import { sitePromotions } from "@/lib/promotions";
import { siteServices } from "@/lib/site-content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const promo = sitePromotions(await publicFeed()).find((p) => p.slug === slug);
  return promo ? promotionMetadata(promo) : {};
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const feed = await publicFeed(),
    all = sitePromotions(feed),
    promo = all.find((p) => p.slug === slug);
  if (!promo) notFound();
  const services = siteServices(feed);
  return (
    <PromotionDetail
      promo={promo}
      services={promo.services
        .map((key) => services.find((s) => s.key === key))
        .filter((s) => !!s)}
      others={all
        .filter((p) => p.slug !== slug && p.status.state !== "ended")
        .slice(0, 4)}
    />
  );
}
