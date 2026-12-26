import Link from "next/link";
import type { Metadata } from "next";
import { BookingLauncher } from "@/components/public-booking/booking-dialog";
import { BookingPreset } from "@/components/public-booking/booking-preset";
import { FAQ } from "@/components/sections/faq";
import { LocationSection } from "@/components/sections/location";
import { NewsButton, NewsCardFrame } from "@/components/sections/news-motion";
import { WorkFinalCTA } from "@/components/sections/our-work-motion";
import { CallButton } from "@/components/site/call-button";
import { JsonLd } from "@/components/seo/json-ld";
import { Icon } from "@/components/ui/icon";
import { Photo } from "@/components/ui/photo";
import { ServiceHero } from "./service-detail-motion";
import { PromotionBanner } from "./promotion-banner";
import {
  PromotionBooking,
  PromotionCountdown,
  PromotionSwitch,
  PromotionTime,
} from "./promotion-countdown";
import type { SiteImage } from "@/lib/content";
import { parseJsonLd } from "@/lib/service-seo";
import { promotionJsonLd, promotionsJsonLd } from "@/lib/structured-data";
import { withImageWidths, type SiteService } from "@/lib/site-content";
import {
  promotionIndexable,
  promotionPeriod,
  type SitePromotion,
} from "@/lib/promotions";

const timed = ({ startDate, endDate, now }: SitePromotion) => ({ startDate, endDate, now });

/** News-card layout; the offer label takes the category's place, the time left sits on the image. */
function PromotionCard({ promo }: { promo: SitePromotion }) {
  const href = "/khuyen-mai/" + promo.slug;
  return (
    <NewsCardFrame image={promo.image} imageLabel={<PromotionTime {...timed(promo)} onImage />}>
      <div className="news-card-copy">
        <div className="article-meta">
          <span>{promo.badge || "Ưu đãi"}</span>
        </div>
        <h3>
          <Link href={href}>{promo.title}</Link>
        </h3>
        {promo.description && <p>{promo.description}</p>}
        <NewsButton href={href}>
          {promo.status.state === "ended" ? "Xem lại" : "Xem ưu đãi"}
        </NewsButton>
      </div>
    </NewsCardFrame>
  );
}
/** Home page block under Dịch vụ: up to 3 running offers in the home news layout; hidden when none run. */
export function PromotionsSection({ list }: { list: SitePromotion[] }) {
  const active = list.filter((p) => p.status.state === "active").slice(0, 3);
  if (!active.length) return null;
  return (
    <section className="section news-section promotions-home">
      <div className="container">
        <div className="news-heading">
          <h2>Ưu đãi đang diễn ra</h2>
        </div>
        <Grid list={active} />
        <div className="section-bottom">
          <NewsButton href="/khuyen-mai" light>
            Xem tất cả
          </NewsButton>
        </div>
      </div>
    </section>
  );
}

/** Service page: the best running offer for this service as a slim card (news-card frame, "Dịch vụ khác" row). */
export function PromotionNotice({ promo }: { promo: SitePromotion }) {
  return (
    <Link className="promotion-notice" href={"/khuyen-mai/" + promo.slug}>
      <Photo {...promo.image} sizes="96px" />
      <span className="promotion-notice-copy">
        <span className="article-meta">
          <span>{promo.badge || "Ưu đãi"}</span>
          <span>/</span>
          <PromotionTime {...timed(promo)} />
        </span>
        <strong>{promo.title}</strong>
      </span>
      <span className="promotion-notice-arrow" aria-hidden>
        <Icon name="arrow" />
      </span>
    </Link>
  );
}

const Grid = ({ list }: { list: SitePromotion[] }) => (
  <div className="news-grid promotions-grid">
    {list.map((p) => (
      <PromotionCard key={p.slug} promo={p} />
    ))}
  </div>
);

/** /khuyen-mai: banner, running offers, upcoming ones, then the ended ones folded away. */
export function PromotionsPage({
  page,
  promotions,
}: {
  page: { title: string; description: string; banner?: SiteImage };
  promotions: SitePromotion[];
}) {
  const by = (s: SitePromotion["status"]["state"]) =>
      promotions.filter((p) => p.status.state === s),
    active = by("active"),
    upcoming = by("upcoming"),
    ended = by("ended");
  // Running offers with their own banner (pinned, then ending soonest); else the page banner.
  const slides = active
    .filter((p) => p.banner)
    .slice(0, 5)
    .map((p) => ({ href: "/khuyen-mai/" + p.slug, title: p.title, image: p.banner! }));
  return (
    <div className="home-page category-page promotions-page" lang="vi">
      <JsonLd data={promotionsJsonLd([...active, ...upcoming])} />
      {slides.length ? (
        <PromotionBanner slides={slides} />
      ) : (
        page.banner && (
        <section className="container category-banner">
          <div className="category-banner-image">
            <Photo {...page.banner} priority sizes="(max-width: 809px) 100vw, 1280px" />
          </div>
        </section>
        )
      )}
      <section className="section news-section promotions-section">
        <div className="container">
          <div className="category-heading">
            <h1>{page.title}</h1>
            {page.description && <p>{page.description}</p>}
          </div>
          {active.length ? (
            <Grid list={active} />
          ) : (
            <p className="promotions-empty">
              Hiện chưa có chương trình nào đang diễn ra. Gọi hoặc nhắn Zalo để được tư vấn ưu đãi
              phù hợp với xe của bạn.
            </p>
          )}
          {upcoming.length > 0 && (
            <>
              <h2 className="promotions-subheading">Sắp diễn ra</h2>
              <Grid list={upcoming} />
            </>
          )}
          {ended.length > 0 && (
            <details className="promotions-ended">
              <summary>Xem chương trình đã kết thúc ({ended.length})</summary>
              <Grid list={ended} />
            </details>
          )}
        </div>
      </section>
      <LocationSection vietnamese />
      <WorkFinalCTA vietnamese />
    </div>
  );
}

export function promotionMetadata(p: SitePromotion): Metadata {
  const title = p.seoTitle || `${p.title} – Khuyến mãi`,
    description = p.seoDescription || p.description || undefined,
    share = p.seoImage || p.banner || p.image,
    path = "/khuyen-mai/" + p.slug;
  return {
    title,
    description,
    robots: { index: promotionIndexable(p), follow: true },
    openGraph: {
      type: "website",
      title,
      description,
      url: path,
      images: [share.media?.og || share.src],
    },
    alternates: { canonical: path },
  };
}

/** Service-page layout: banner, the offer (period, conditions, services, article), FAQ, booking sidebar. */
export function PromotionDetail({
  promo,
  services,
  others,
}: {
  promo: SitePromotion;
  services: SiteService[];
  others: SitePromotion[];
}) {
  const extra = parseJsonLd(promo.seoSchema || "").blocks || [],
    time = timed(promo);
  return (
    <div className="detail-page service-detail-page promotion-detail-page">
      <JsonLd data={promotionJsonLd(promo, services)} />
      {extra.map((block, i) => (
        <JsonLd key={i} data={block} />
      ))}
      <PromotionSwitch
        {...time}
        running={
          <BookingPreset
            serviceKeys={services.map((s) => s.key)}
            note={`Khuyến mãi: ${promo.title}`}
          />
        }
      />
      <ServiceHero service={promo} />
      <div className="container service-body">
        <div className="service-main">
          <div className="article-body service-article">
            <div className="rich-content">
              <PromotionSwitch
                {...time}
                ended={
                  <p>
                    Chương trình đã kết thúc. <Link href="/khuyen-mai">Xem các ưu đãi đang diễn ra</Link>.
                  </p>
                }
              />
              <h2>{promo.title}</h2>
              <PromotionCountdown {...time} />
              <p>
                {promo.badge && (
                  <>
                    <strong>Ưu đãi:</strong> {promo.badge}
                    <br />
                  </>
                )}
                <strong>Thời gian áp dụng:</strong> {promotionPeriod(promo)}
              </p>
              {promo.description && <p>{promo.description}</p>}
              {promo.conditions.length > 0 && (
                <>
                  <h3>Điều kiện áp dụng</h3>
                  <ul>
                    {promo.conditions.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </>
              )}
              {services.length > 0 && (
                <>
                  <h3>Dịch vụ áp dụng</h3>
                  <ul>
                    {services.map((s) => (
                      <li key={s.key}>
                        <Link href={"/dich-vu/" + s.slug}>{s.title}</Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            {promo.html && (
              <div
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: withImageWidths(promo.html) }}
              />
            )}
          </div>
          {promo.faq.length > 0 && <FAQ items={promo.faq} description="" compact />}
        </div>
        <aside className="service-sidebar">
          <div className="service-contact-card">
            <div className="service-contact-copy">
              <h3>
                <PromotionSwitch
                  {...time}
                  running="Nhận ưu đãi này"
                  ended="Chương trình đã kết thúc"
                />
              </h3>
              <p>
                <PromotionSwitch
                  {...time}
                  running="Đặt lịch trước, cố vấn sẽ xác nhận và áp dụng ưu đãi khi bạn mang xe đến."
                  ended="Liên hệ DPAuto để được tư vấn các ưu đãi đang áp dụng cho xe của bạn."
                />
              </p>
            </div>
            <div className="service-contact-actions">
              <PromotionBooking {...time}>
                <BookingLauncher label="Đặt lịch nhận ưu đãi" />
              </PromotionBooking>
              <CallButton />
            </div>
          </div>
          {others.length > 0 && (
            <div className="other-services">
              <h3>Ưu đãi khác</h3>
              <div className="other-services-list">
                {others.map((item) => (
                  <Link href={"/khuyen-mai/" + item.slug} key={item.slug}>
                    <Photo {...item.image} />
                    <span>{item.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
      <WorkFinalCTA />
    </div>
  );
}
