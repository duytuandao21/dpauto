"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FAQ } from "@/components/sections/faq";
import { AccessoryCard } from "@/components/sections/accessories";
import { BookingLauncher } from "@/components/public-booking/booking-dialog";
import { BookingPreset } from "@/components/public-booking/booking-preset";
import { accessoryPrice } from "@/lib/accessories";
import type { SiteAccessory } from "@/lib/site-content";
import { useContactPhone } from "@/components/site/site-content";
import { ReadMore } from "@/components/ui/read-more";

const money = (v: number) => `${v.toLocaleString("vi-VN")}đ`;

export function AccessoryDetail({
  product,
  related,
  categoryHref,
}: {
  product: SiteAccessory;
  related: SiteAccessory[];
  /** The product's category page, shown in the breadcrumb. */
  categoryHref?: string;
}) {
  // Rotating advisor number (or the shop's) for the call and Zalo buttons.
  const phone = useContactPhone();
  const pics = product.images.length
    ? product.images
    : [{ src: product.image, alt: product.name }];
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  // The main photo is a scroll-snap strip: swipe on touch screens, thumbnails jump on desktop.
  // While a click scrolls the strip, the photos it passes must not become active one by one.
  const target = useRef<number | null>(null);
  const smooth = () =>
    matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const show = (i: number) => {
    const el = strip.current;
    setActive(i);
    target.current = i;
    el?.scrollTo({ left: i * el.clientWidth, behavior: smooth() });
  };
  const onScroll = () => {
    const el = strip.current;
    if (!el || !el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (target.current !== null) {
      if (i !== target.current) return;
      target.current = null;
    }
    setActive(i);
  };
  // A swipe or wheel on the photo hands control back to the user.
  const release = () => {
    target.current = null;
  };
  // Keep the current thumbnail centred in its own scrolling column (never scrolls the page).
  const thumbs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = thumbs.current,
      thumb = box?.children[active] as HTMLElement | undefined;
    if (!box || !thumb) return;
    const b = box.getBoundingClientRect(),
      t = thumb.getBoundingClientRect();
    // Absolute target, so a new image mid-animation retargets smoothly instead of stacking scrolls.
    box.scrollTo({
      top: box.scrollTop + t.top - b.top - (b.height - t.height) / 2,
      left: box.scrollLeft + t.left - b.left - (b.width - t.width) / 2,
      behavior: smooth(),
    });
  }, [active]);
  // The chosen version sets the price shown and the booking note; none = the product's own price.
  const [vi, setVi] = useState(0);
  const version = product.variants[vi],
    cur = version || product;
  const onSale =
    cur.salePrice != null && cur.price != null && cur.salePrice < cur.price;
  const sections = [
    product.bodyHtml && { id: "gioi-thieu", label: "Giới thiệu" },
    product.specs.length > 0 && { id: "thong-so", label: "Thông số" },
    product.inBox.length > 0 && { id: "trong-hop", label: "Trong hộp" },
    product.faq.length > 0 && { id: "cau-hoi", label: "Câu hỏi" },
  ].filter((s): s is { id: string; label: string } => !!s);
  const keySpecs = product.specs.filter((s) => s.key).slice(0, 4);
  // Shown under the photos on desktop, below the description on phones (CSS picks one).
  const specStrip = (where: "gallery" | "info") =>
    keySpecs.length > 0 && (
      <dl className={`accessory-keyspecs accessory-keyspecs--${where}`}>
        {keySpecs.map((s, i) => (
          <div key={s.label + i}>
            {s.icon && <Icon name={s.icon} />}
            <dd>{s.value}</dd>
            <dt>{s.label}</dt>
          </div>
        ))}
      </dl>
    );
  return (
    <>
      {/* Booking from here pre-ticks accessory installation and names the product. */}
      <BookingPreset
        serviceKeys={["nang-cap-lap-dat-phu-kien-o-to"]}
        note={`Lắp đặt: ${product.name}${version ? ` (${version.name})` : ""}`}
      />
      <section className="section accessory-detail">
        <div className="container">
          <nav className="accessory-breadcrumb" aria-label="Đường dẫn">
            <Link href="/">Trang chủ</Link>
            <Icon name="chevron" />
            <Link href="/phu-kien">Phụ kiện</Link>
            <Icon name="chevron" />
            {categoryHref && (
              <>
                <Link href={categoryHref}>{product.category}</Link>
                <Icon name="chevron" />
              </>
            )}
            <span aria-current="page">{product.name}</span>
          </nav>
          <div className="accessory-top">
            <div className="accessory-gallery">
              {pics.length > 1 && (
                <div
                  className="accessory-thumbs"
                  aria-label="Ảnh sản phẩm"
                  ref={thumbs}
                >
                  {pics.map((p, i) => (
                    <button
                      key={p.src + i}
                      type="button"
                      aria-label={`Xem ảnh ${i + 1}`}
                      aria-current={i === active}
                      onClick={() => show(i)}
                    >
                      <Photo {...p} sizes="96px" />
                    </button>
                  ))}
                </div>
              )}
              <div className="accessory-main">
                <div
                  className="accessory-strip"
                  ref={strip}
                  onScroll={onScroll}
                  onPointerDown={release}
                  onWheel={release}
                >
                  {pics.map((p, i) => (
                    <div className="accessory-slide" key={p.src + i}>
                      <Photo
                        {...p}
                        priority={i === 0}
                        sizes="(max-width: 1199px) 100vw, 50vw"
                      />
                    </div>
                  ))}
                </div>
                {pics.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="accessory-nav"
                      data-dir="prev"
                      aria-label="Ảnh trước"
                      onClick={() => show((active - 1 + pics.length) % pics.length)}
                    >
                      <Icon name="chevron" />
                    </button>
                    <button
                      type="button"
                      className="accessory-nav"
                      data-dir="next"
                      aria-label="Ảnh sau"
                      onClick={() => show((active + 1) % pics.length)}
                    >
                      <Icon name="chevron" />
                    </button>
                  </>
                )}
                {pics.length > 1 && (
                  <span className="accessory-counter" aria-hidden="true">
                    {active + 1}/{pics.length}
                  </span>
                )}
              </div>
              {specStrip("gallery")}
            </div>
            <div className="accessory-info">
              <h1>{product.name}</h1>
              <div className="accessory-price">
                <strong>{accessoryPrice(cur)}</strong>
                {onSale && (
                  <>
                    <s>{money(cur.price!)}</s>
                    <span className="accessory-badge">
                      -
                      {Math.round((1 - cur.salePrice! / cur.price!) * 100)}
                      %
                    </span>
                  </>
                )}
              </div>
              {product.variants.length > 1 && (
                <div
                  className="accessories-filters"
                  role="group"
                  aria-label="Chọn phiên bản"
                >
                  {product.variants.map((v, i) => (
                    <button
                      key={v.name + i}
                      type="button"
                      className={`accessories-filter ${i === vi ? "is-selected" : ""}`}
                      aria-pressed={i === vi}
                      onClick={() => setVi(i)}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
              )}
              {product.description && (
                <p className="accessory-description">{product.description}</p>
              )}
              {specStrip("info")}
              <div className="accessory-actions">
                <BookingLauncher label="Đặt lịch lắp đặt" />
                <Button href={phone.href} variant="secondary" icon="phone">
                  Gọi
                </Button>
                {/* Zalo chat on the number currently shown. */}
                <Button
                  href={phone.zalo}
                  variant="secondary"
                  icon="zalo"
                >
                  Zalo
                </Button>
              </div>
              <p className="accessory-note">
                <Icon name="shield" />
                Lắp đặt và bảo hành tại trạm
              </p>
            </div>
          </div>
        </div>
      </section>
      {sections.length > 1 && (
        <nav className="accessory-tabs" aria-label="Mục trong trang">
          <div className="container">
            {sections.map((s) => (
              <a key={s.id} href={"#" + s.id}>
                {s.label}
              </a>
            ))}
          </div>
        </nav>
      )}
      {product.bodyHtml && (
        <section className="section accessory-block" id="gioi-thieu">
          <div className="container">
            <h2>Giới thiệu</h2>
            {/* Long introductions start collapsed with a "Xem thêm" toggle. */}
            <ReadMore
              html={product.bodyHtml}
              className="rich-content accessory-body"
              anchorId="gioi-thieu"
            />
          </div>
        </section>
      )}
      {product.specs.length > 0 && (
        <section className="section accessory-block" id="thong-so">
          <div className="container">
            <h2>Thông số kỹ thuật</h2>
            <dl className="accessory-specs">
              {product.specs.map((s, i) => (
                <div key={s.label + i}>
                  <dd>{s.value}</dd>
                  <dt>{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}
      {product.inBox.length > 0 && (
        <section className="section accessory-block" id="trong-hop">
          <div className="container">
            <h2>Trong hộp có gì</h2>
            <ul className="accessory-inbox">
              {product.inBox.map((x, i) => (
                <li key={x.title + i}>
                  {x.image && (
                    <div className="accessory-inbox-photo">
                      <Photo {...x.image} sizes="240px" />
                    </div>
                  )}
                  <span>{x.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {product.faq.length > 0 && (
        <section className="section accessory-block" id="cau-hoi">
          <div className="container">
            <FAQ items={product.faq} compact />
          </div>
        </section>
      )}
      {related.length > 0 && (
        <section className="section accessory-block accessory-related">
          <div className="container">
            <h2>Phụ kiện liên quan</h2>
            <ul className="accessories-grid">
              {related.map((p) => (
                <li key={p.id}>
                  <AccessoryCard product={p} href={"/phu-kien/" + p.id} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
