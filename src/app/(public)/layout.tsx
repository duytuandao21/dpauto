import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ContactDock } from "@/components/layout/contact-dock";
import { BackToTop } from "@/components/layout/back-to-top";
import { SeasonalSnow } from "@/components/layout/seasonal-decoration";
import { SiteEffects } from "@/components/motion/site-effects";
import {
  SiteContentProvider,
  type SiteData,
} from "@/components/site/site-content";
import { publicFeed } from "@/lib/public-cms";
import { businessJsonLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import {
  type Feed,
  siteCatalog,
  siteVehicles,
  siteNavigation,
  siteProjects,
  siteServices,
  siteSettings,
} from "@/lib/site-content";

// The CMS feed may come from process memory (no tagged fetch), so pages need their own expiry:
// scheduled articles and ended promotions still change on time. CMS writes revalidate at once.
export const revalidate = 300;

function pageAssets(feed: Feed): Feed["assets"] {
  const ids = JSON.stringify(
    feed.items.filter((d) => d.kind === "PAGE" && !d.withdrawn).map((d) => d.payload),
  ).matchAll(/"assetId":"([^"]+)"/g);
  return Object.fromEntries(
    [...ids].flatMap(([, id]) => (feed.assets[id] ? [[id, feed.assets[id]]] : [])),
  );
}

async function siteData(): Promise<SiteData> {
  // Without the CMS this throws and app/error.tsx shows the maintenance page.
  const feed = await publicFeed();
  return {
    settings: siteSettings(feed),
    navigation: siteNavigation(feed),
    pages: Object.fromEntries(
      feed.items
        .filter((d) => d.kind === "PAGE")
        // These articles are rendered on the server only; keep them off every other page.
        .map((d) => [
          d.key,
          d.withdrawn
            ? null
            : ["phu-kien", "services"].includes(d.key)
              ? { ...d.payload, body: undefined }
              : d.payload,
        ]),
    ),
    services: siteServices(feed).map(
      ({ key, slug, title, description, image, price, icon, shortcutImage, upgrade }) => ({
        key,
        slug,
        title,
        description,
        image,
        price,
        icon,
        shortcutImage,
        upgrade,
      }),
    ),
    catalog: siteCatalog(feed),
    vehicles: siteVehicles(feed),
    projects: siteProjects(feed),
    // Every page ships this to the browser: only the media that PAGE payloads point to (useImage).
    assets: pageAssets(feed),
    preview: feed.preview,
    renderedAt: Date.now(),
  };
}

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await siteData();
  return (
    <SiteContentProvider value={data}>
      <JsonLd data={businessJsonLd(data.settings)} />
      <SiteEffects>
        <SeasonalSnow />
        <Header />
        <main id="main-content">{children}</main>
        <Footer />
        <ContactDock />
        <BackToTop />
      </SiteEffects>
      {data.preview && (
        <a className="preview-bar" href="/api/preview/exit">
          Đang xem trước bản nháp · Thoát xem trước
        </a>
      )}
    </SiteContentProvider>
  );
}
