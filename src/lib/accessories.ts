import type { SiteImage } from "./content";

/** Giá VND, ví dụ 5.490.000đ; sản phẩm chưa có giá hiển thị "Liên hệ". */
export const accessoryPrice = (product: {
  price?: number | null;
  salePrice?: number | null;
  variants?: { price?: number | null; salePrice?: number | null }[];
}) => {
  const price = product.salePrice ?? product.price;
  // Versions at different prices: price holds the cheapest, so the card reads "Từ …".
  const from =
    new Set(product.variants?.map((v) => v.salePrice ?? v.price ?? null)).size > 1;
  return typeof price === "number"
    ? `${from ? "Từ " : ""}${price.toLocaleString("vi-VN")}đ`
    : "Liên hệ";
};
/** Fields the catalogue needs; CMS products and the built-in list both fit. */
export type CatalogItem = {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  image: string;
  /** Uploaded CMS image: pre-sized variants, so the card loads the width it needs. */
  media?: SiteImage["media"];
  /** All product photos (CMS); the card flips to the second one on hover. */
  images?: SiteImage[];
  price?: number | null;
  salePrice?: number | null;
};

/** Brand filter tiles on /phu-kien; logos live in public/images/brands (shared with the homepage). */
export const accessoryBrands = [
  { name: "70mai", file: "70mai", width: 447, height: 447 },
  { name: "ICAR", file: "icar", width: 1094, height: 658 },
  { name: "Nextbase", file: "nextbase", width: 572, height: 72 },
  { name: "VietMap", file: "vietmap", width: 3508, height: 634 },
  { name: "Zestech", file: "zestech", width: 800, height: 228 },
] as const;

/** Lowercase without Vietnamese accents, so "camera hanh trinh" finds "Camera hành trình". */
export const searchText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .trim();

/** Stable catalogue id from a name; older products stored the brand/category name itself. */
export const catalogId = (name: string) =>
  searchText(name)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const accessorySorts = [
  { value: "newest", label: "Mới nhất" },
  { value: "name-asc", label: "Tên A → Z" },
  { value: "name-desc", label: "Tên Z → A" },
] as const;
export type AccessorySort = (typeof accessorySorts)[number]["value"];

/** Brand + category + accent-insensitive search; "newest" keeps catalogue order (newest first). */
export function filterAccessories<T extends CatalogItem>({
  query = "",
  brand = "",
  category = "",
  sort = "newest",
  items,
}: {
  query?: string;
  brand?: string;
  category?: string;
  sort?: AccessorySort;
  items: T[];
}) {
  const words = searchText(query).split(/\s+/).filter(Boolean);
  const list = items.filter(
    (p) =>
      (!brand || p.brand === brand) &&
      (!category || p.category === category) &&
      words.every((w) =>
        searchText(
          `${p.name} ${p.brand} ${p.category} ${p.description}`,
        ).includes(w),
      ),
  );
  if (sort === "newest") return list;
  const byName = list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  return sort === "name-desc" ? byName.reverse() : byName;
}
