import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArticleMeta, NewsSection } from "@/components/sections/news";
import { richHtml } from "@/components/sections/shared";
import { FAQ } from "@/components/sections/faq";
import { ArticleToc } from "@/components/pages/article-toc";
import { withHeadingIds } from "@/lib/article-toc";
import { WorkFinalCTA } from "@/components/sections/our-work-motion";
import { Photo } from "@/components/ui/photo";
import {
  publicArticles,
  publicFeed,
  publicMetadata,
  publicContent,
} from "@/lib/public-cms";
import { image } from "@/lib/site-content";
import { parseJsonLd } from "@/lib/service-seo";
import { articleJsonLd, faqJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/json-ld";

/** Published payload of a CMS article (absent for built-in articles never edited). */
const articlePayload = async (slug: string) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (await publicContent()).find((d) => d.kind === "NEWS" && d.key === slug)
    ?.payload as any;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = (await publicArticles()).find((a) => a.slug === slug);
  const p = await articlePayload(slug);
  // SEO saved in the article wins; older settings from the SEO page ("/news/<slug>") come next.
  const base = await publicMetadata("/news/" + slug, {
    title: article?.title,
    description: article?.description,
    ...(p?.noindex ? { robots: { index: false, follow: true } } : {}),
  });
  if (!article) return base;
  const title = p?.seoTitle || base.title,
    description = p?.seoDescription || base.description;
  const share =
    (p?.seoImage && image(p.seoImage, (await publicFeed()).assets)) ||
    (base.openGraph?.images ? undefined : article.image);
  return {
    ...base,
    title,
    description,
    openGraph: {
      ...base.openGraph,
      type: "article",
      title: title as string,
      description: description || undefined,
      url: "/tin-tuc/" + slug,
      ...(share ? { images: [share.media?.og || share.src] } : {}),
    },
    alternates: { canonical: "/tin-tuc/" + slug },
  };
}
export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const articles = await publicArticles();
  const article = articles.find((a) => a.slug === slug);
  if (!article) notFound();
  const p = await articlePayload(slug);
  // Admin-added blocks go next to the generated ones; invalid text (saved before checks) is skipped.
  const extra = parseJsonLd(p?.seoSchema || "").blocks || [];
  const { html, toc } = withHeadingIds(richHtml(article.content));
  const hasToc = toc.length > 0;
  const faq = article.faq || [];
  return (
    <div className="detail-page article-detail-page">
      <JsonLd
        data={articleJsonLd({
          ...article,
          description: p?.seoDescription || article.description,
          publishAt: p?.publishAt,
          author: p?.author,
        })}
      />
      {faq.length > 0 && <JsonLd data={faqJsonLd(faq)} />}
      {extra.map((block: Record<string, unknown>, i: number) => (
        <JsonLd key={i} data={block} />
      ))}
      <article className="article-page">
        {/* With headings: article on the left, a sticky table of contents on the right from the title down. */}
        <div className={hasToc ? "article-layout" : undefined}>
          <div className="article-main">
            <header className="article-heading">
              <ArticleMeta article={article} showUpdated />
              <h1>{article.title}</h1>
              <p>{article.description}</p>
            </header>
            <div className="article-cover">
              <div className="article-cover-image">
                <Photo
                  {...article.image}
                  priority
                  sizes={hasToc ? "(min-width: 1200px) 760px, 100vw" : "1100px"}
                />
              </div>
            </div>
            <div className="article-body">
              {hasToc && <ArticleToc items={toc} variant="inline" />}
              <div
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: html }}
              />
              {faq.length > 0 && <FAQ items={faq} compact />}
              <Link href="/tin-tuc" className="back-link">
                &lt; Quay lại Tin tức &amp; Ưu đãi
              </Link>
            </div>
          </div>
          {hasToc && <ArticleToc items={toc} variant="side" />}
        </div>
      </article>
      <NewsSection
        title="Tin khác từ DPAuto"
        items={articles.filter((a) => a.slug !== slug).slice(0, 3)}
        more={false}
      />
      <WorkFinalCTA />
    </div>
  );
}
