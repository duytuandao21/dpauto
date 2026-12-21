import { cache } from "react";
import { cookies, draftMode } from "next/headers";
import { image as resolveImage, type Feed } from "./site-content";
import { PREVIEW_COOKIE } from "./preview";
import { mergePublishedArticles } from "./cms-content";
import type { Metadata } from "next";
import { localPath } from "./public-paths";
import type { Article } from "./content";
import { cmsImageSrc, type PublicDocument, type CmsPayload } from "./api/cms";

/** Thrown when the backend cannot be reached; app/error.tsx then shows "Website đang cập nhật". */
export const OFFLINE = "Website đang cập nhật. Vui lòng quay lại sau ít phút.";
export const CMS_TAG = "cms";
// `next build` prerenders a few static pages (the 404 page) and may run without the backend.
const building = process.env.NEXT_PHASE === "phase-production-build";
const backend = () => process.env.API_INTERNAL_URL || "http://127.0.0.1:4002";

class FeedHttpError extends Error {
  constructor(readonly status: number) {
    super("Không tải được nội dung website. Vui lòng thử lại sau.");
  }
}
/** Fetches and checks one feed; unreachable backend → OFFLINE (the maintenance page, never the template content). */
async function loadFeed(url: string, init: RequestInit): Promise<Feed> {
  let r!: Response, value: { data?: Partial<Feed> } | undefined;
  try {
    r = await fetch(url, { ...init, signal: AbortSignal.timeout(5000) });
    // Inside the try: the timeout can also fire while a multi-MB body is still streaming.
    if (r.ok) value = await r.json();
  } catch (e) {
    console.warn(
      `[public-cms] Không kết nối được backend ${backend()}:`,
      (e as Error & { cause?: Error }).cause?.message || (e as Error).message,
    );
    throw new Error(OFFLINE);
  }
  if (!r.ok) {
    console.warn(`[public-cms] Backend ${backend()} trả lỗi HTTP ${r.status}`);
    throw new FeedHttpError(r.status);
  }
  if (!Array.isArray(value?.data?.items))
    throw new Error("Nội dung website không hợp lệ.");
  return { items: value.data.items, assets: value.data.assets || {} };
}

// The live feed can exceed Next's 2 MB fetch-cache limit, which made every render fetch and parse it again.
// One parsed copy per server process is kept here instead; /api/revalidate clears it on CMS writes.
const LIVE_MS = 60_000;
const mem = globalThis as typeof globalThis & {
  __dpFeed?: { feed: Feed; at: number };
  __dpFeedLoad?: Promise<Feed>;
  __dpFeedGen?: number;
};
/** Drops the in-memory copy; a load already in flight is not stored (it may predate the CMS write). */
export function clearLiveFeed() {
  mem.__dpFeedGen = (mem.__dpFeedGen || 0) + 1;
  mem.__dpFeed = mem.__dpFeedLoad = undefined;
}
function liveFeed(): Promise<Feed> {
  const hit = mem.__dpFeed,
    // Initialised here: `undefined === 0` would never store the first load.
    gen = (mem.__dpFeedGen ??= 0);
  // No stale fallback on errors: a down backend shows the maintenance page, not an old copy.
  if (hit && Date.now() - hit.at < LIVE_MS) return Promise.resolve(hit.feed);
  if (!mem.__dpFeedLoad) {
    // Concurrent renders share one request.
    const load: Promise<Feed> = loadFeed(`${backend()}/api/v1/public/content`, {
      next: { tags: [CMS_TAG], revalidate: 300 },
    })
      .then((feed) => {
        if (mem.__dpFeedGen === gen) mem.__dpFeed = { feed, at: Date.now() };
        return feed;
      })
      .finally(() => {
        if (mem.__dpFeedLoad === load) mem.__dpFeedLoad = undefined;
      });
    mem.__dpFeedLoad = load;
  }
  return mem.__dpFeedLoad;
}

/** Published website content; in Next draft mode (admin preview) the latest drafts instead. */
export const publicFeed = cache(
  async (): Promise<Feed & { preview: boolean }> => {
    if (process.env.NEXT_PUBLIC_API_ENABLED !== "true") throw new Error(OFFLINE);
    let token: string | undefined;
    try {
      if ((await draftMode()).isEnabled)
        token = (await cookies()).get(PREVIEW_COOKIE)?.value;
    } catch {}
    try {
      if (token)
        try {
          const url = `${backend()}/api/v1/public/cms/preview?token=${encodeURIComponent(token)}`;
          return { ...(await loadFeed(url, { cache: "no-store" })), preview: true };
        } catch (e) {
          // An expired preview link falls back to the live website instead of an error page.
          if (!(e instanceof FeedHttpError && e.status === 403)) throw e;
        }
      return { ...(await liveFeed()), preview: false };
    } catch (e) {
      if (building) return { items: [], assets: {}, preview: false };
      throw e;
    }
  },
);
export const publicContent = async (): Promise<PublicDocument[]> =>
  (await publicFeed()).items;
export function cmsImage(p?: CmsPayload | null) {
  return p?.imageId
    ? { src: p.image?.og || cmsImageSrc(p), alt: p.title }
    : undefined;
}
export async function publicPage(key: string) {
  return (await publicContent()).find(
    (d) => d.kind === "PAGE" && d.key === key,
  );
}
export async function publicArticles(): Promise<Article[]> {
  const feed = await publicFeed();
  return mergePublishedArticles(feed.items, feed.assets);
}
export async function publicMetadata(
  path: string,
  fallback: Metadata,
): Promise<Metadata> {
  const feed = await publicFeed(),
    content = feed.items;
  const page = content.find(
    (d) =>
      d.kind === "PAGE" &&
      d.key === (path === "/" ? "home.hero" : path.slice(1)) &&
      !d.withdrawn,
  );
  // The home banner's headline is not a search title, so "/" only uses its own SEO setting.
  const d =
      content.find((d) => d.kind === "SEO" && d.key === path && !d.withdrawn) ||
      (path === "/" ? undefined : page),
    p = d?.payload;
  // Canonical = the public URL without query (filters, tracking); pages with their own set it after.
  const canonical = { alternates: { canonical: localPath(path) } };
  const hidden =
    !!page?.payload?.noindex ||
    (typeof fallback.robots === "object" && fallback.robots?.index === false);
  if (!p)
    return {
      ...canonical,
      ...fallback,
      ...(hidden ? { robots: { index: false, follow: true } } : {}),
    };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const value = (p as any).image?.src
    ? resolveImage((p as any).image, feed.assets)
    : undefined;
  const image = value
    ? { src: value.media?.og || value.src, alt: value.alt }
    : cmsImage(p);
  // Fields left empty keep the page's own default instead of dropping it.
  const title = p.title || fallback.title,
    description = p.description || fallback.description;
  return {
    ...canonical,
    ...fallback,
    title,
    description,
    robots: { index: !p.noindex && !hidden, follow: true },
    openGraph: {
      ...fallback.openGraph,
      ...(typeof title === "string" ? { title } : {}),
      ...(description ? { description } : {}),
      ...(image ? { images: [image.src] } : {}),
    },
  };
}
