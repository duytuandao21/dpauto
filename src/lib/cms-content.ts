import type { Article, SiteImage } from "./content";
import { cmsImageSrc, type CmsAsset, type PublicDocument } from "./api/cms";
import { image as resolveImage, richToHtml } from "./site-content";

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c]!,
  );
/** CMS dates are YYYY-MM-DD; the website shows DD/MM/YYYY like the built-in articles. */
const shown = (d: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) ? d.split("-").reverse().join("/") : d;

export function mergePublishedArticles(
  documents: PublicDocument[],
  assets: Record<string, CmsAsset> = {},
): Article[] {
  const published: (Article & { sort: string })[] = [];
  for (const d of documents) {
    if (d.kind !== "NEWS") continue;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const p = d.payload as any;
    if (d.withdrawn || p?.hidden) continue;
    const image: SiteImage | undefined = p?.image?.src
      ? resolveImage(p.image, assets)
      : p?.imageId
        ? {
            src: cmsImageSrc(p),
            alt: p.title,
            media: p.image?.webp ? p.image : assets[p.imageId],
          }
        : undefined;
    if (!p || !image) continue;
    published.push({
      slug: d.key,
      title: p.title,
      description: p.description,
      category: p.category || "",
      date: shown(p.date || ""),
      sort: p.date || "",
      image,
      content: p.body
        ? [{ tag: "html", text: "", html: richToHtml(p.body, assets) }]
        : (p.blocks || []).map((b: { tag: string; text: string }) => ({
            tag: b.tag,
            text: b.text,
            html: escape(b.text),
          })),
      ...(p.updatedDate && p.updatedDate > (p.date || "")
        ? { updated: shown(p.updatedDate) }
        : {}),
      faq: (p.faq || []).filter(
        (f: { question: string; answer: string }) =>
          f.question?.trim() && f.answer?.trim(),
      ),
    });
  }
  return published
    .sort(
      (a, b) => b.sort.localeCompare(a.sort) || a.slug.localeCompare(b.slug),
    )
    .map(({ sort: _, ...a }) => a);
}
