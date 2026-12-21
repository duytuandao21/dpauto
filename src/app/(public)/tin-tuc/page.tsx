import type { Metadata } from "next";
import { NewsBanner } from "@/components/sections/news-page-motion";
import { WorkFinalCTA as ReferenceFinalCTA } from "@/components/sections/our-work-motion";
import { NewsSection, FeaturedArticle } from "@/components/sections/news";
import { publicArticles, publicMetadata } from "@/lib/public-cms";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { pageDefaultsFor } from "@/lib/page-seo";

export const generateMetadata = (): Promise<Metadata> =>
  publicMetadata("/news", pageDefaultsFor("/news"));
export default async function NewsPage() {
  const articles = await publicArticles();
  return (
    <div className="news-page">
      <PageJsonLd path="/news" />
      <NewsBanner />
      {articles.length > 0 && (
        <FeaturedArticle article={articles[0]} />
      )}
      <NewsSection
        title="Tin tức, hướng dẫn & ưu đãi"
        items={articles}
        more={false}
      />
      <ReferenceFinalCTA />
    </div>
  );
}
