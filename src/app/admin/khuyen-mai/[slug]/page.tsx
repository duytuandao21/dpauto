import { PromotionEditor } from "@/components/cms/pages/promotions";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PromotionEditor key={slug} slug={slug === "moi" ? null : slug} />;
}
