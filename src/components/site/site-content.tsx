"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  advisorForSlot,
  nextSlotAt,
  rotationSlot,
  telHref,
  zaloHref,
} from "@/lib/phone-rotation";
import type { ServicePrice } from "@/lib/service-price";
import type { CmsAsset } from "@/lib/api/cms";
import type { SiteImage } from "@/lib/content";
import { defaultNavigation, defaultSettings } from "@/lib/cms-defaults";
import {
  image as resolveImage,
  siteCatalog,
  siteVehicles,
  type Payload,
  type SiteCatalog,
  type SiteAccessory,
  type SiteProject,
  type siteNavigation,
  type siteSettings,
} from "@/lib/site-content";

export type SiteData = {
  settings: ReturnType<typeof siteSettings>;
  navigation: ReturnType<typeof siteNavigation>;
  /** Published PAGE payloads by key; null = withdrawn. Missing = built-in default. */
  pages: Record<string, Payload | null>;
  services: {
    slug: string;
    title: string;
    description: string;
    image: SiteImage;
    /** CMS key; the booking catalogue mirrors it as marketingSlug. */
    key?: string;
    /** null/absent = "Liên hệ báo giá". */
    price?: ServicePrice;
    /** Homepage shortcut: uploaded icon image, else this line icon name (serviceIcons). */
    shortcutImage?: SiteImage;
    icon?: string;
    /** Homepage tab: Nâng cấp & bảo vệ (true) or Bảo dưỡng & sửa chữa. */
    upgrade?: boolean;
  }[];
  accessories: SiteAccessory[];
  catalog: SiteCatalog;
  vehicles: ReturnType<typeof siteVehicles>;
  projects: SiteProject[];
  assets: Record<string, CmsAsset>;
  preview: boolean;
  /** Server render time (ms), so the phone rotation slot matches between server and browser. */
  renderedAt: number;
};
const fallback: SiteData = {
  settings: {
    ...defaultSettings,
    phoneHref: "tel:+84772584279",
    zaloHref: "https://zalo.me/0772584279",
    custom: false,
  },
  navigation: { ...defaultNavigation, custom: false },
  pages: {},
  services: [],
  accessories: [],
  catalog: siteCatalog({ items: [], assets: {} }),
  vehicles: siteVehicles({ items: [], assets: {} }),
  projects: [],
  assets: {},
  preview: false,
  renderedAt: 0,
};
const Context = createContext<SiteData>(fallback);
export function SiteContentProvider({
  value,
  children,
}: {
  value: SiteData;
  children: ReactNode;
}) {
  // Phone rotation: every visitor sees the same advisor number for the current time slot.
  // The first render uses the server's time so the hydrated HTML matches; then it follows the clock.
  const { phoneRotation, phoneRotationHours: hours, advisorPhones } = value.settings;
  const [slot, setSlot] = useState(() => rotationSlot(value.renderedAt, hours));
  useEffect(() => {
    if (!phoneRotation) return;
    let timer: number | undefined;
    const tick = () => {
      const now = rotationSlot(Date.now(), hours);
      setSlot(now);
      timer = window.setTimeout(tick, Math.max(1000, nextSlotAt(now, hours) - Date.now()));
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [phoneRotation, hours]);
  const advisor = phoneRotation ? advisorForSlot(advisorPhones, slot) : null;
  const data = useMemo(
    () =>
      advisor
        ? {
            ...value,
            settings: {
              ...value.settings,
              phone: advisor.phone,
              phoneHref: telHref(advisor.phone),
              zaloHref: zaloHref(advisor.zalo || advisor.phone),
            },
          }
        : value,
    [value, advisor],
  );
  return <Context.Provider value={data}>{children}</Context.Provider>;
}
export const useSite = () => useContext(Context);
/** The number to call and message right now (rotating advisor, else the shop's number). */
export function useContactPhone() {
  const { settings } = useContext(Context);
  return {
    phone: settings.phone,
    href: settings.phoneHref,
    zalo: settings.zaloHref,
  };
}
/** A page section merged over its built-in defaults; null when hidden or withdrawn. */
export function useSection<T extends Payload>(
  key: string,
  defaults: T,
): (T & Payload) | null {
  const raw = useContext(Context).pages[key];
  if (raw === null || raw?.hidden) return null;
  return { ...defaults, ...(raw || {}) };
}
export function useImage() {
  const { assets } = useContext(Context);
  return (v: Payload | null | undefined, fallbackImage?: SiteImage) =>
    resolveImage(v as never, assets) || fallbackImage;
}
