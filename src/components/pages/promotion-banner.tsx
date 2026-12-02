"use client";

import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Photo } from "@/components/ui/photo";
import type { SiteImage } from "@/lib/content";

const interval = 5000;
const sizes = "(max-width: 809px) 100vw, 1280px";

/** /khuyen-mai banner: running offers' banners crossfade like the home hero; each links to its offer. */
export function PromotionBanner({
  slides,
}: {
  slides: { href: string; title: string; image: SiteImage }[];
}) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const swipe = useRef<number | null>(null);
  const moved = useRef(false);
  const current = index % count;

  // Same timing as the home hero: restarts on every change, so a dot tap gets the full 5 seconds.
  useEffect(() => {
    if (count < 2 || paused || reduced) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearTimeout(timer);
  }, [current, count, paused, reduced]);

  const go = (step: number) => setIndex((current + step + count) % count);
  return (
    <section className="container category-banner">
      <div
        className="category-banner-image promotion-banner"
        aria-roledescription="carousel"
        aria-label="Chương trình khuyến mãi đang diễn ra"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onPointerDown={(e) => {
          moved.current = false;
          if (e.pointerType !== "mouse") swipe.current = e.clientX;
        }}
        onPointerUp={(e) => {
          const start = swipe.current;
          swipe.current = null;
          if (start === null || count < 2) return;
          const dx = e.clientX - start;
          if (Math.abs(dx) > 40) {
            moved.current = true;
            go(dx < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => (swipe.current = null)}
      >
        {slides.map((s, i) => (
          <Link
            key={s.href}
            href={s.href}
            className="hero-slide"
            data-active={i === current || undefined}
            role="group"
            aria-roledescription="slide"
            aria-label={`${s.title} (${i + 1} / ${count})`}
            aria-hidden={i !== current}
            tabIndex={i === current ? undefined : -1}
            // A swipe changes the slide; it must not also open the offer.
            onClick={(e) => moved.current && e.preventDefault()}
          >
            <Photo {...s.image} priority={i === 0} sizes={sizes} />
          </Link>
        ))}
        {count > 1 && (
          <div className="hero-slider-dots">
            {slides.map((s, i) => (
              <button
                key={s.href}
                type="button"
                aria-label={`Xem ưu đãi ${i + 1}`}
                aria-current={i === current || undefined}
                onClick={() => setIndex(i)}
              >
                <span />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
