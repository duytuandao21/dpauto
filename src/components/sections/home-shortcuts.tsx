"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Photo } from "@/components/ui/photo";
import { Button } from "@/components/ui/button";
import { Icon, serviceIcons } from "@/components/ui/icon";
import type { SiteImage } from "@/lib/content";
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

// shortcut: demo grouping by title words; replace with the admin's per-service group once approved.
const isUpgrade = (title: string) => /decal|ppf|phim|ceramic|nâng cấp|phụ kiện/i.test(title);

/**
 * Under the hero: accessory search, one tile per service, accessory category links.
 * `groups` (demo): "split" = repair | upgrade side by side; "rows" = one compact row each.
 */
export function HomeShortcuts({ groups }: { groups?: "split" | "rows" } = {}) {
  const { services, accessories: list, catalog } = useSite();
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const items: CatalogItem[] = list;
  const shown = services;
  const hits =
    query.trim().length >= 2
      ? filterAccessories({ query, items }).slice(0, 5)
      : [];
  // Every category the admin added, in CMS order (each opens its category page).
  const categories = catalog.categories;
  // Both rows share one column count, so accessory tiles line up under the services.
  const columns = {
    "--shortcut-columns": Math.min(10, Math.max(shown.length, categories.length)),
  } as React.CSSProperties;
  const search = () =>
    router.push(
      "/phu-kien" + (query.trim() ? "?q=" + encodeURIComponent(query.trim()) : ""),
    );

  return (
    <section className="home-shortcuts" aria-label="Lối tắt">
      <div className="container">
        <div
          className={`home-shortcuts-card${groups ? " home-shortcuts-card--compact" : ""}`}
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

          {(() => {
            const sets: [string, typeof shown][] = groups
              ? [
                  ["Dịch vụ sửa chữa", shown.filter((s) => !isUpgrade(s.title))],
                  ["Dịch vụ nâng cấp", shown.filter((s) => isUpgrade(s.title))],
                ]
              : [["Dịch vụ", shown]];
            // Split halves share one column count so both rows of tiles are the same size.
            const half = {
              "--shortcut-columns": Math.max(...sets.map(([, l]) => l.length)),
            } as React.CSSProperties;
            const rows = sets.map(([title, items]) => (
              <div className="home-shortcuts-group" key={title}>
                <div className="home-shortcuts-head">
                  <h2>{title}</h2>
                  <Link href="/dich-vu">Xem tất cả</Link>
                </div>
                <ul className="home-shortcuts-tiles" style={groups === "split" ? half : columns}>
                  {items.map((s) => (
                    <ShortcutTile
                      key={s.slug}
                      href={"/dich-vu/" + s.slug}
                      title={s.title}
                      image={"shortcutImage" in s ? s.shortcutImage : undefined}
                      icon={"icon" in s ? s.icon : undefined}
                      fallback={bundledServiceIcon(s.slug) || defaultServiceIcon}
                    />
                  ))}
                </ul>
              </div>
            ));
            return groups === "split" ? <div className="home-shortcuts-split">{rows}</div> : rows;
          })()}

          {categories.length > 0 && (
            <div className="home-shortcuts-group home-shortcuts-group--line">
              <div className="home-shortcuts-head">
                <h2>Phụ kiện</h2>
                <Link href="/phu-kien">Xem tất cả</Link>
              </div>
              <ul className="home-shortcuts-tiles" style={columns}>
                {categories.map((c) => (
                  <ShortcutTile
                    key={c.id}
                    href={"/phu-kien/" + c.slug}
                    title={c.name}
                    image={c.image}
                    fallback={defaultAccessoryIcon}
                  />
                ))}
              </ul>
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
