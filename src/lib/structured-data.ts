// schema.org JSON-LD for Google: the business (every public page) and each service page.
import type { SiteImage } from "./content";
import type {
  SiteAccessory,
  SiteCategoryPage,
  SiteService,
  siteSettings,
} from "./site-content";
import { openingHours } from "./service-seo";
import type { SitePromotion } from "./promotions";

type Settings = ReturnType<typeof siteSettings>;

const origin = () => (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const abs = (path: string) => (/^https?:\/\//.test(path) ? path : origin() + path);
const imageUrl = (i?: SiteImage) => (i ? abs(i.media?.og || i.src) : undefined);
const businessId = () => origin() + "/#business";

export function businessJsonLd(s: Settings) {
  const hours = openingHours(s.hours || []);
  return {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    "@id": businessId(),
    name: s.name,
    url: origin() + "/",
    telephone: s.phone,
    ...(s.email ? { email: s.email } : {}),
    ...(s.logoImage ? { logo: imageUrl(s.logoImage), image: imageUrl(s.logoImage) } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: s.address,
      addressLocality: s.city,
      addressCountry: "VN",
    },
    ...(s.directions ? { hasMap: s.directions } : {}),
    ...(hours.length ? { openingHours: hours } : {}),
    sameAs: Object.values(s.socials || {}).filter(Boolean),
  };
}

export function serviceJsonLd(service: SiteService, s: Settings) {
  const url = origin() + "/dich-vu/" + service.slug;
  const price = service.price;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Service",
      "@id": url + "#service",
      name: service.title,
      serviceType: service.title,
      description: service.seoDescription || service.description,
      url,
      image: imageUrl(service.banner || service.image),
      provider: { "@id": businessId() },
      areaServed: s.city,
      ...(price
        ? {
            offers:
              price.kind === "FROM"
                ? { "@type": "AggregateOffer", priceCurrency: "VND", lowPrice: price.amount }
                : { "@type": "Offer", priceCurrency: "VND", price: price.amount },
          }
        : {}),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        ["Trang chủ", "/"],
        ["Dịch vụ", "/dich-vu"],
        [service.title, "/dich-vu/" + service.slug],
      ].map(([name, path], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: origin() + path,
      })),
    },
  ];
  const faq = service.faq.filter((f) => f.question && f.answer);
  if (faq.length)
    graph.push({
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  return { "@context": "https://schema.org", "@graph": graph };
}

/** FAQ block of a page whose other JSON-LD is typed in Admin › SEO. */
export function faqJsonLd(faq: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** Accessory category page: the page, its breadcrumb, the listed products and the FAQ. */
export function categoryJsonLd(
  page: SiteCategoryPage,
  products: { id: string; name: string }[],
) {
  const url = origin() + "/phu-kien/" + page.slug;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "CollectionPage",
      "@id": url,
      name: page.name,
      description: page.seoDescription || page.intro,
      url,
      image: imageUrl(page.banner || page.image),
      isPartOf: { "@id": origin() + "/#business" },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: products.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name,
          url: origin() + "/phu-kien/" + p.id,
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        ["Trang chủ", "/"],
        ["Phụ kiện", "/phu-kien"],
        [page.name, "/phu-kien/" + page.slug],
      ].map(([name, path], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: origin() + path,
      })),
    },
  ];
  if (page.faq.length)
    graph.push({
      "@type": "FAQPage",
      mainEntity: page.faq.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Accessory detail page: the product with its price, its breadcrumb and the FAQ. */
export function productJsonLd(
  p: SiteAccessory,
  category?: { name: string; slug: string },
) {
  const path = "/phu-kien/" + p.id,
    url = origin() + path,
    price = p.salePrice ?? p.price,
    // Versions at different prices: one price range for the product.
    prices = p.variants
      .map((v) => v.salePrice ?? v.price)
      .filter((x): x is number => typeof x === "number" && x > 0);
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Product",
      "@id": url + "#product",
      name: p.name,
      description: p.seoDescription || p.description,
      url,
      sku: p.id,
      image: p.images.map(imageUrl),
      ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}),
      ...(p.category ? { category: p.category } : {}),
      // No price = "Liên hệ" on the page, so no offer is claimed.
      ...(new Set(prices).size > 1
        ? {
            offers: {
              "@type": "AggregateOffer",
              url,
              priceCurrency: "VND",
              lowPrice: Math.min(...prices),
              highPrice: Math.max(...prices),
              offerCount: prices.length,
              seller: { "@id": businessId() },
            },
          }
        : typeof price === "number" && price > 0
        ? {
            offers: {
              "@type": "Offer",
              url,
              priceCurrency: "VND",
              price,
              seller: { "@id": businessId() },
            },
          }
        : {}),
    },
    crumbs([
      ["Trang chủ", "/"],
      ["Phụ kiện", "/phu-kien"],
      ...(category ? [[category.name, "/phu-kien/" + category.slug] as [string, string]] : []),
      [p.name, path],
    ]),
  ];
  if (p.faq.length)
    graph.push({
      "@type": "FAQPage",
      mainEntity: p.faq.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  return { "@context": "https://schema.org", "@graph": graph };
}

/** News article: the post (date, author, cover) and its breadcrumb. */
export function articleJsonLd(a: {
  slug: string;
  title: string;
  description: string;
  /** Shown date "dd/mm/yyyy"; a scheduled post's publishAt (ISO) wins. */
  date: string;
  publishAt?: string;
  /** Shown date of the last update; absent = never updated. */
  updated?: string;
  image?: SiteImage;
  author?: string;
}) {
  const path = "/tin-tuc/" + a.slug,
    url = origin() + path,
    iso = (s = "") => {
      const d = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      return d ? `${d[3]}-${d[2]}-${d[1]}` : undefined;
    },
    published = a.publishAt || iso(a.date),
    modified = iso(a.updated) || published;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": url + "#article",
        headline: a.title,
        description: a.description,
        url,
        mainEntityOfPage: url,
        ...(a.image ? { image: imageUrl(a.image) } : {}),
        ...(published ? { datePublished: published } : {}),
        ...(modified ? { dateModified: modified } : {}),
        author: a.author
          ? { "@type": "Person", name: a.author }
          : { "@id": businessId() },
        publisher: { "@id": businessId() },
        inLanguage: "vi",
      },
      crumbs([
        ["Trang chủ", "/"],
        ["Tin tức", "/tin-tuc"],
        [a.title, path],
      ]),
    ],
  };
}

const crumbs = (list: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: list.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: origin() + path,
  })),
});

/** /khuyen-mai: the running and upcoming promotions as a list. */
export function promotionsJsonLd(list: SitePromotion[]) {
  const url = origin() + "/khuyen-mai";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        name: "Khuyến mãi",
        url,
        isPartOf: { "@id": businessId() },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: list.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: p.title,
            url: url + "/" + p.slug,
          })),
        },
      },
      crumbs([
        ["Trang chủ", "/"],
        ["Khuyến mãi", "/khuyen-mai"],
      ]),
    ],
  };
}

/** One promotion: an Offer from the business on the services it covers, with its validity dates. */
export function promotionJsonLd(p: SitePromotion, services: SiteService[]) {
  const url = origin() + "/khuyen-mai/" + p.slug;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Offer",
      "@id": url + "#offer",
      name: p.title,
      description: p.seoDescription || p.description,
      url,
      image: imageUrl(p.banner || p.image),
      ...(p.startDate ? { validFrom: p.startDate } : {}),
      ...(p.endDate ? { validThrough: p.endDate + "T23:59:59+07:00" } : {}),
      availability:
        p.status.state === "ended"
          ? "https://schema.org/Discontinued"
          : p.status.state === "upcoming"
            ? "https://schema.org/PreOrder"
            : "https://schema.org/InStock",
      offeredBy: { "@id": businessId() },
      ...(services.length
        ? {
            itemOffered: services.map((s) => ({
              "@type": "Service",
              name: s.title,
              url: origin() + "/dich-vu/" + s.slug,
            })),
          }
        : {}),
    },
    crumbs([
      ["Trang chủ", "/"],
      ["Khuyến mãi", "/khuyen-mai"],
      [p.title, "/khuyen-mai/" + p.slug],
    ]),
  ];
  if (p.faq.length)
    graph.push({
      "@type": "FAQPage",
      mainEntity: p.faq.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  return { "@context": "https://schema.org", "@graph": graph };
}
