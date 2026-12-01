"use client";
import { headerDefaults } from "@/lib/cms-defaults";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { services, site as staticSite, type SiteImage } from "@/lib/content";
import { defaultAccessoryIcon } from "@/lib/service-icons";
import { useSite } from "@/components/site/site-content";
import { homeNavigation, homeServices } from "@/lib/home-vi";
import { HeaderButton } from "./header-button";
import { Photo } from "@/components/ui/photo";
import { SiteLogo } from "./site-logo";
import { BookingLauncher } from "@/components/public-booking/booking-dialog";

/** Main menu items, shared by the header and the footer's "Khám phá" column. */
export function headerLinks(menu: ReturnType<typeof useSite>["navigation"]) {
  return menu.custom
    ? menu.header
    : [
        homeNavigation[0],
        { label: "Phụ kiện", href: "/phu-kien" },
        ...headerDefaults(),
      ];
}
export function Header() {
  const path = usePathname();
  const vietnamese = true;
  const content = useSite();
  const site = content.settings.custom ? content.settings : staticSite;
  const { navigation: menu, services: cmsServices } = content;
  const links = headerLinks(menu);
  const menuServices = cmsServices.length
    ? cmsServices
    : vietnamese
      ? homeServices
      : services;
  const [mobile, setMobile] = useState(false);
  // Desktop menus that open on hover: services and accessory categories.
  const [dropdown, setDropdown] = useState<Dropdown | null>(null);
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const close = () => {
    setMobile(false);
    setDropdown(null);
  };

  useEffect(() => {
    setMobile(false);
    setDropdown(null);
  }, [path]);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) {
        setDropdown(null);
        setMobile(false);
      }
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDropdown(null);
        setMobile(false);
      }
    };
    const breakpoint = matchMedia("(min-width: 1200px)");
    const reset = () => {
      setDropdown(null);
      setMobile(false);
    };
    breakpoint.addEventListener("change", reset);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      breakpoint.removeEventListener("change", reset);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <header
      className={`site-header ${mobile ? "is-menu-open" : ""}`}
      lang={vietnamese ? "vi" : "en"}
      ref={root}
    >
      <div className="container header-inner">
        <Link
          href="/"
          className="brand"
          aria-label={vietnamese ? "Trang chủ DPAuto" : "DPAuto home"}
          onClick={close}
        >
          <SiteLogo sizes="132px" priority />
        </Link>
        <nav
          className="desktop-nav"
          aria-label={vietnamese ? "Điều hướng chính" : "Main navigation"}
        >
          {/* Menus are found by link, so reordering the menu in the admin keeps them in place. */}
          {links.map((item) =>
            item.href === "/dich-vu" ? (
              <NavDropdown
                key={item.href}
                id="services-menu"
                label={item.label}
                href={item.href}
                allLabel="Xem tất cả dịch vụ"
                open={dropdown === "services"}
                onOpen={() => setDropdown("services")}
                onClose={close}
                reduced={!!reduced}
                items={menuServices.map((service) => ({
                  href: `/dich-vu/${service.slug}`,
                  label: service.title,
                  image: service.image,
                }))}
              />
            ) : item.href === "/phu-kien" ? (
              <NavDropdown
                key={item.href}
                id="accessories-menu"
                label={item.label}
                href={item.href}
                allLabel="Xem tất cả phụ kiện"
                icons
                open={dropdown === "accessories"}
                onOpen={() => setDropdown("accessories")}
                onClose={close}
                reduced={!!reduced}
                items={content.catalog.categories.map((c) => ({
                  href: "/phu-kien/" + c.slug,
                  label: c.name,
                  image: c.image,
                }))}
              />
            ) : (
              <Link
                key={item.href}
                className="nav-link"
                href={item.href}
                onClick={close}
                aria-current={path === item.href ? "page" : undefined}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <div className="header-actions">
          <HeaderButton href={site.phoneHref} phone className="header-call">
            <span className="desktop-call">
              {vietnamese ? "Gọi" : "Call Us:"} {site.phone}
            </span>
            <span className="mobile-call">
              {vietnamese ? "Gọi ngay" : "Call Us"}
            </span>
          </HeaderButton>
          <BookingLauncher
            label="Đặt lịch"
            className="header-button header-booking"
          />
          <button
            type="button"
            aria-label={
              vietnamese
                ? mobile
                  ? "Đóng menu"
                  : "Mở menu"
                : mobile
                  ? "Close menu"
                  : "Open menu"
            }
            aria-expanded={mobile}
            aria-controls="mobile-navigation"
            className="menu-toggle"
            onClick={() => {
              setMobile(!mobile);
              setDropdown(null);
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {mobile ? (
                <path d="m6 6 12 12M6 18 18 6" />
              ) : (
                <path d="M4 5h16M4 12h16M4 19h16" />
              )}
            </svg>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {mobile && (
          <motion.div
            className="mobile-menu-panel"
            id="mobile-navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", duration: 0.4, bounce: 0.2 }
            }
          >
            <div className="mobile-menu-content">
              <nav
                className="mobile-nav"
                aria-label={
                  vietnamese
                    ? "Điều hướng trên điện thoại"
                    : "Mobile navigation"
                }
              >
                <Link href="/" className="nav-link" onClick={close}>
                  {vietnamese ? "Trang chủ" : "Home"}
                </Link>
                {links.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="nav-link"
                    onClick={close}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mobile-menu-actions">
                <HeaderButton href={site.phoneHref} phone onClick={close}>
                  {vietnamese ? "Gọi" : "Call Us:"} {site.phone}
                </HeaderButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

type Dropdown = "services" | "accessories";

/** Desktop menu link with a hover/focus panel of child pages (photo or icon + name). */
function NavDropdown({
  id,
  label,
  href,
  allLabel,
  items,
  icons = false,
  open,
  onOpen,
  onClose,
  reduced,
}: {
  id: string;
  label: string;
  href: string;
  allLabel: string;
  items: { href: string; label: string; image?: SiteImage }[];
  /** Transparent PNG icons (accessory categories): shown whole, with the default icon when missing. */
  icons?: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  reduced: boolean;
}) {
  return (
    <div className="nav-services" onMouseEnter={onOpen} onMouseLeave={onClose}>
      <Link
        href={href}
        className="nav-link"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={id}
        onFocus={onOpen}
        onClick={onClose}
      >
        {label}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </Link>
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            className={`services-menu${icons ? " is-icons" : ""}`}
            role="region"
            aria-label={label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", duration: 0.4, bounce: 0.2 }
            }
          >
            <div className="services-menu-grid">
              {items.map((item) => (
                <Link key={item.href} href={item.href} onClick={onClose}>
                  {item.image ? (
                    <Photo {...item.image} alt="" sizes="60px" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- small static PNG, already sized
                    <img
                      className="services-menu-icon"
                      src={defaultAccessoryIcon}
                      alt=""
                      width={160}
                      height={160}
                    />
                  )}
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
            <Link className="services-menu-all" href={href} onClick={onClose}>
              {allLabel}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
