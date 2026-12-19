"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Photo } from "@/components/ui/photo";
import { Button } from "@/components/ui/button";
import { Icon, serviceIcons } from "@/components/ui/icon";
import type { SiteImage } from "@/lib/content";
import type { SiteAccessory } from "@/lib/site-content";
import {
  bundledServiceIcon,
  defaultAccessoryIcon,
  defaultServiceIcon,
} from "@/lib/service-icons";
import { useSite } from "@/components/site/site-content";
import {
  accessoryPrice,
  filterAccessories,
  type CatalogItem,
} from "@/lib/accessories";

/** Under the hero: accessory search, then service and accessory tiles under three tabs. */
export function HomeShortcuts({ accessories: list }: { accessories: SiteAccessory[] }) {
  const { services, catalog } = useSite();
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState(0);
  const items: CatalogItem[] = list;
  const shown = services;
  const hits =
    query.trim().length >= 2
      ? filterAccessories({ query, items }).slice(0, 5)
      : [];
  // Every category the admin added, in CMS order (each opens its category page).
  const categories = catalog.categories;
  const serviceTile = (s: (typeof shown)[number]) => (
    <ShortcutTile
      key={s.slug}
      href={"/dich-vu/" + s.slug}
      title={s.title}
      image={s.shortcutImage}
      icon={s.icon}
      fallback={bundledServiceIcon(s.slug) || defaultServiceIcon}
    />
  );
  // A tab with nothing in it (no upgrade services, no categories yet) is left out.
  const tabs = [
    {
      label: "Phụ kiện ô tô",
      short: "Phụ kiện",
      href: "/phu-kien",
      tiles: categories.map((c) => (
        <ShortcutTile
          key={c.id}
          href={"/phu-kien/" + c.slug}
          title={c.name}
          image={c.image}
          fallback={defaultAccessoryIcon}
        />
      )),
    },
    {
      label: "Bảo dưỡng & sửa chữa",
      short: "Sửa chữa",
      href: "/dich-vu",
      tiles: shown.filter((s) => !s.upgrade).map(serviceTile),
    },
    {
      label: "Nâng cấp & bảo vệ",
      short: "Nâng cấp",
      href: "/dich-vu",
      tiles: shown.filter((s) => s.upgrade).map(serviceTile),
    },
  ].filter((t) => t.tiles.length);
  const current = tabs[Math.min(tab, tabs.length - 1)];
  // All tabs share one column count, so tiles keep their size when switching tabs.
  const columns = {
    "--shortcut-columns": Math.min(10, Math.max(5, ...tabs.map((t) => t.tiles.length))),
  } as React.CSSProperties;
  // Arrow keys move between tabs (WAI-ARIA tabs pattern); only the active tab is in the Tab order.
  const tabKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (tabs.indexOf(current) + step + tabs.length) % tabs.length;
    setTab(next);
    document.getElementById(`${listId}-tab-${next}`)?.focus();
  };
  const search = () =>
    router.push(
      "/phu-kien" + (query.trim() ? "?q=" + encodeURIComponent(query.trim()) : ""),
    );

  return (
    <section className="home-shortcuts" aria-label="Lối tắt">
      <div className="container">
        <div
          className="home-shortcuts-card"
        >
          <form
            className="home-shortcuts-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              search();
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
            }}
          >
            <label className="home-shortcuts-field">
              <span className="home-shortcuts-sr">Tìm phụ kiện</span>
              <Icon name="search" />
              <input
                type="search"
                value={query}
                placeholder="Tìm phụ kiện: camera hành trình, màn hình Android…"
                autoComplete="off"
                aria-controls={hits.length ? listId : undefined}
                aria-expanded={open && hits.length > 0}
                onFocus={() => setOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpen(true);
                }}
                onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
              />
            </label>
            <Button type="submit" icon="search">
              Tìm
            </Button>
            {open && query.trim().length >= 2 && (
              <div
                className="home-shortcuts-results"
                id={listId}
                // Keeps focus in the input, so Safari (no focus on click) doesn't close it mid-click.
                onMouseDown={(e) => e.preventDefault()}
              >
                {hits.length ? (
                  <ul>
                    {hits.map((p) => (
                      <li key={p.id}>
                        <Link href={"/phu-kien/" + p.id}>
                          <span className="home-shortcuts-thumb">
                            <Photo src={p.image} media={p.media} alt="" sizes="48px" />
                          </span>
                          <span>
                            <strong>{p.name}</strong>
                            <small>{accessoryPrice(p)}</small>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Chưa có phụ kiện phù hợp.</p>
                )}
                <button type="submit" className="home-shortcuts-all">
                  Xem tất cả kết quả cho “{query.trim()}”
                </button>
              </div>
            )}
          </form>

          {current && (
            <div className="home-shortcuts-tabbed">
              <div
                className="home-shortcuts-tabs"
                role="tablist"
                aria-label="Nhóm dịch vụ"
                onKeyDown={tabKey}
              >
                {tabs.map((t, i) => (
                  <button
                    key={t.label}
                    type="button"
                    role="tab"
                    id={`${listId}-tab-${i}`}
                    aria-selected={t === current}
                    aria-controls={`${listId}-panel-${i}`}
                    tabIndex={t === current ? 0 : -1}
                    onClick={() => setTab(i)}
                  >
                    <span className="home-shortcuts-tab-long">{t.label}</span>
                    <span className="home-shortcuts-tab-short">{t.short}</span>
                  </button>
                ))}
              </div>
              {/* Every panel is laid out in the same cell, so the card keeps the tallest tab's height. */}
              <div className="home-shortcuts-panels">
                {tabs.map((t, i) => (
                  <div
                    key={t.label}
                    role="tabpanel"
                    id={`${listId}-panel-${i}`}
                    aria-labelledby={`${listId}-tab-${i}`}
                    className={t === current ? undefined : "is-inactive"}
                    inert={t !== current}
                  >
                    <ul className="home-shortcuts-tiles" style={columns}>
                      {t.tiles}
                    </ul>
                    <Link className="home-shortcuts-more" href={t.href}>
                      Xem tất cả <Icon name="chevron" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Tile with: uploaded image → line icon the admin picked → bundled/default image. */
function ShortcutTile({
  href,
  title,
  image,
  icon,
  fallback,
}: {
  href: string;
  title: string;
  image?: SiteImage;
  icon?: string;
  fallback: string;
}) {
  const picked = serviceIcons.find(([name]) => name === icon)?.[0];
  return (
    <li>
      <Link href={href}>
        {!image && picked ? (
          <span className="home-shortcuts-icon">
            <Icon name={picked} />
          </span>
        ) : (
          <span className="home-shortcuts-icon is-image">
            {image ? (
              <Photo {...image} alt="" sizes="64px" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- small static PNG, already sized
              <img src={fallback} alt="" width={160} height={160} />
            )}
          </span>
        )}
        <span>{title}</span>
      </Link>
    </li>
  );
}
