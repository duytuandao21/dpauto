// Promotions (/khuyen-mai): CMS documents of kind PROMOTION, with a status derived from their dates.
import {
  image,
  mergeList,
  richToHtml,
  type Feed,
  type Payload,
} from "./site-content";
import { days, promotionStatus, vnToday } from "./promotion-dates";

export * from "./promotion-dates";

/** Published promotions with their status; sorted active (pinned, ending soonest) → upcoming → ended (newest). */
export function sitePromotions(feed: Feed, now = Date.now()) {
  const today = vnToday(now);
  const list = mergeList(feed, "PROMOTION", []).map(({ key, payload: p }) => {
    const banner = image(p.banner, feed.assets),
      card = image(p.image, feed.assets);
    return {
      slug: key,
      title: String(p.title || ""),
      description: String(p.description || ""),
      badge: String(p.badge || ""),
      startDate: p.startDate as string | undefined,
      endDate: p.endDate as string | undefined,
      pinned: !!p.pinned,
      image: card || banner || { src: "/images/hero-dpauto.png", alt: String(p.title || "") },
      banner,
      conditions: ((p.conditions || []) as string[]).filter(Boolean),
      services: ((p.services || []) as string[]).filter(Boolean),
      /** Only server pages render this; the list never sends it to the browser. */
      html: p.body ? richToHtml(p.body, feed.assets) : "",
      faq: ((p.faq || []) as { question: string; answer: string }[]).filter(
        (f) => f.question && f.answer,
      ),
      seoTitle: p.seoTitle as string | undefined,
      seoDescription: p.seoDescription as string | undefined,
      seoImage: image(p.seoImage, feed.assets),
      seoSchema: p.seoSchema as string | undefined,
      noindex: !!(p as Payload).noindex,
      status: promotionStatus(p, today),
      /** Render time; the countdowns start from it so the cached HTML and the first client render match. */
      now,
    };
  });
  const rank = { active: 0, upcoming: 1, ended: 2 } as const;
  return list.sort(
    (a, b) =>
      rank[a.status.state] - rank[b.status.state] ||
      (a.status.state === "active"
        ? +b.pinned - +a.pinned || (a.endDate || "9999").localeCompare(b.endDate || "9999")
        : a.status.state === "upcoming"
          ? (a.startDate || "").localeCompare(b.startDate || "")
          : (b.endDate || "").localeCompare(a.endDate || "")),
  );
}
export type SitePromotion = ReturnType<typeof sitePromotions>[number];
/** Ended promotions stay reachable (shared links) but leave Google after this many days. */
export const ENDED_INDEX_DAYS = 180;
export const promotionIndexable = (p: SitePromotion, today = vnToday()) =>
  !p.noindex &&
  !(p.status.state === "ended" && p.endDate && days(p.endDate, today) > ENDED_INDEX_DAYS);
