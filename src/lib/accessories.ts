import type { SiteImage } from "./content";
// Sample products: the homepage shows the first four, /phu-kien shows all. Replace with DPAuto's catalogue.
export const accessories = [
  {
    id: "70mai-a810",
    brand: "70mai",
    category: "Camera hành trình",
    name: "70mai A810",
    price: 5490000,
    description: "Ghi lại hành trình với hình ảnh 4K rõ nét.",
    image: "/images/accessories/70mai-a810.png",
    source: "https://70mai.eu/product/70mai-dash-cam-4k-a810/",
  },
  {
    id: "icar-elliview-s4",
    brand: "ICAR",
    category: "Màn hình Android",
    name: "ICAR Elliview S4",
    price: 8990000,
    description: "Thêm tiện ích giải trí và hỗ trợ quan sát khi lái xe.",
    image: "/images/accessories/icar-elliview-s4.png",
    source:
      "https://icar.vn/san-pham/man-hinh-android-elliview-s4-basic-3gb-32gb-camera-360",
  },
  {
    id: "icar-ip24l",
    brand: "ICAR",
    category: "Cảm biến áp suất lốp",
    name: "ICAR Ellisafe IP24L",
    price: 1890000,
    description: "Theo dõi áp suất lốp, an tâm hơn trên mỗi hành trình.",
    image: "/images/accessories/icar-ip24l.jpg",
    source: "https://icar.vn/san-pham/cam-bien-ap-suat-lop-ip24l",
  },
  {
    id: "icar-elliview-d5",
    brand: "ICAR",
    category: "Android Box",
    name: "ICAR Elliview D5",
    price: 6490000,
    description: "Trải nghiệm tiện ích Android trên màn hình nguyên bản.",
    image: "/images/accessories/icar-elliview-d5.jpg",
    source: "https://icar.vn/san-pham/android-box-icar-elliview-d5",
  },
  // Sample catalogue for the /phu-kien preview (images from icar.vn product pages).
  {
    id: "ellicam-a770",
    brand: "ICAR",
    category: "Camera hành trình",
    name: "ICAR Ellicam A770",
    price: 3290000,
    description: "Ghi hình trước sau chuẩn 2K, xem lại nhanh qua Wi-Fi.",
    image: "/images/accessories/ellicam-a770.jpg",
    source: "https://icar.vn/san-pham/camera-hanh-trinh-ellicam-a750",
  },
  {
    id: "nextbase-a263",
    brand: "Nextbase",
    category: "Camera hành trình",
    name: "Nextbase A263 Wifi+",
    price: 4590000,
    description: "Camera trước sau, kết nối điện thoại để lưu video tiện lợi.",
    image: "/images/accessories/nextbase-a263.jpg",
    source: "https://icar.vn/san-pham/camera-hanh-trinh-nextbase-a263-wifi",
  },
  {
    id: "ellicam-a620",
    brand: "ICAR",
    category: "Camera hành trình",
    name: "ICAR Ellicam A620",
    price: 2490000,
    description: "Màn hình lớn, có cảnh báo tốc độ và camera phạt nguội.",
    image: "/images/accessories/ellicam-a620.jpg",
    source: "https://icar.vn/san-pham/camera-hanh-trinh-ellicam-a620",
  },
  {
    id: "elliview-s6-pro",
    brand: "ICAR",
    category: "Màn hình Android",
    name: "ICAR Elliview S6 Pro",
    price: 14990000,
    description: "Màn hình liền camera 360, quan sát xung quanh xe dễ dàng.",
    image: "/images/accessories/elliview-s6-pro.jpg",
    source:
      "https://icar.vn/san-pham/man-hinh-android-lien-cam-360-elliview-s6-pro",
  },
  {
    id: "elliview-q6l",
    brand: "ICAR",
    category: "Màn hình Android",
    name: "ICAR Elliview Q6L",
    price: 17990000,
    description: "Màn hình lớn 13,3 inch chuẩn 2K, tích hợp Google Maps.",
    image: "/images/accessories/elliview-q6l.jpg",
    source: "https://icar.vn/san-pham/man-hinh-android-elliview-q6l",
  },
  {
    id: "elliview-d6-pro",
    brand: "ICAR",
    category: "Android Box",
    name: "ICAR Elliview D6 Pro",
    price: 7990000,
    description: "Hỗ trợ Android Auto và Apple CarPlay trên màn hình zin.",
    image: "/images/accessories/elliview-d6-pro.jpg",
    source: "https://icar.vn/san-pham/android-box-elliview-d6-pro",
  },
  {
    id: "elliview-d5-plus-2",
    brand: "ICAR",
    category: "Android Box",
    name: "ICAR Elliview D5 Plus 2",
    price: 6990000,
    description: "Thêm bản đồ và ứng dụng giải trí cho màn hình nguyên bản.",
    image: "/images/accessories/elliview-d5-plus-2.jpg",
    source: "https://icar.vn/san-pham/android-box-icar-elliview-d5-plus-2",
  },
  {
    id: "ellisafe-i3mx",
    brand: "ICAR",
    category: "Cảm biến áp suất lốp",
    name: "ICAR Ellisafe i3MX",
    price: 2290000,
    description: "Dành riêng cho Mitsubishi Xforce, hiển thị trên màn zin.",
    image: "/images/accessories/ellisafe-i3mx.jpg",
    source: "https://icar.vn/san-pham/cam-bien-ap-suat-lop-ellisafe-i3mx",
  },
  {
    id: "ellisafe-j43",
    brand: "ICAR",
    category: "Cảm biến áp suất lốp",
    name: "ICAR Ellisafe J43",
    price: 1990000,
    description: "Theo dõi áp suất và nhiệt độ lốp ngay trên màn hình xe.",
    image: "/images/accessories/ellisafe-j43.jpg",
    source: "https://icar.vn/san-pham/cam-bien-ap-suat-lop-icar-ellisafe-j43",
  },
  {
    id: "gspeed",
    brand: "ICAR",
    category: "Cảnh báo tốc độ",
    name: "ICAR GSpeed",
    price: 1290000,
    description: "Cảnh báo tốc độ giới hạn kịp thời trên mỗi cung đường.",
    image: "/images/accessories/gspeed.png",
    source: "https://icar.vn/san-pham/canh-bao-toc-do-gioi-han-gspeed",
  },
  {
    id: "vietmap-ts-5k",
    brand: "VietMap",
    category: "Camera hành trình",
    name: "VietMap TS-5K",
    price: 3990000,
    description: "Camera hai kênh nhỏ gọn, thiết kế sang trọng.",
    image: "/images/accessories/vietmap-ts-5k.png",
    source: "https://vietmap.vn/vietmap-ts-5k",
  },
  {
    id: "vietmap-speedmap-m2",
    brand: "VietMap",
    category: "Camera hành trình",
    name: "VietMap SpeedMap M2",
    price: 2190000,
    description: "Luôn hiển thị tốc độ giới hạn trong khi ghi hình.",
    image: "/images/accessories/vietmap-speedmap-m2.png",
    source: "https://vietmap.vn/vietmap-speedmap-m2",
  },
  {
    id: "zestech-c500",
    brand: "Zestech",
    category: "Camera hành trình",
    name: "Zestech C500 ADAS",
    price: 3490000,
    description: "Ghi hình 4K, hỗ trợ cảnh báo va chạm ADAS.",
    image: "/images/accessories/zestech-c500.webp",
    source: "https://zestech.vn/san-pham/camera-hanh-trinh-c500-adas",
  },
  {
    id: "zestech-dx165",
    brand: "Zestech",
    category: "Android Box",
    name: "Zestech DX165",
    price: 5990000,
    description: "Nâng cấp màn hình zin thành màn hình Android thông minh.",
    image: "/images/accessories/zestech-dx165.webp",
    source: "https://zestech.vn/san-pham/android-box-zestech-dx165",
  },
  {
    id: "zestech-tpms",
    brand: "Zestech",
    category: "Cảm biến áp suất lốp",
    name: "Zestech TPMS theo xe",
    price: 2490000,
    description: "Cảm biến áp suất lốp lắp zin cho Honda, Mitsubishi, Toyota.",
    image: "/images/accessories/zestech-tpms.webp",
    source: "https://zestech.vn/san-pham/cam-bien-ap-suat-lop-theo-xe",
  },
] as const;
export type Accessory = (typeof accessories)[number];

/** Giá VND (giá mẫu để xem trước), ví dụ 5.490.000đ; sản phẩm chưa có giá hiển thị "Liên hệ". */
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
export function filterAccessories<T extends CatalogItem = Accessory>({
  query = "",
  brand = "",
  category = "",
  sort = "newest",
  items = accessories as unknown as T[],
}: {
  query?: string;
  brand?: string;
  category?: string;
  sort?: AccessorySort;
  items?: T[];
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
