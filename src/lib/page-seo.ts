// Built-in search title/description of each fixed public page, keyed by its SEO path (old
// English paths stay as keys, see public-paths.ts). Used by the pages and by Admin › SEO.
export const siteDescription =
  "DPAuto – Trạm Dịch Vụ Toàn Trung: bảo dưỡng, sửa chữa, vệ sinh họng nạp, dán PPF, phim cách nhiệt, decal đổi màu và phụ kiện ô tô tại 787–789 Quốc lộ 13, Hiệp Bình, TP. Hồ Chí Minh.";

export const pageSeo: Record<
  string,
  { label: string; title: string; description?: string }
> = {
  "/": {
    label: "Trang chủ",
    title: "Chăm sóc ô tô chuyên nghiệp",
    description:
      "Dịch vụ chăm sóc ô tô, vệ sinh nội thất, hiệu chỉnh sơn, phủ ceramic và dán phim bảo vệ tại DPAuto.",
  },
  "/services": { label: "Dịch vụ", title: "Dịch vụ" },
  "/phu-kien": {
    label: "Phụ kiện",
    title: "Phụ kiện ô tô",
    description:
      "Camera hành trình, màn hình Android, Android Box và cảm biến áp suất lốp đang có tại cửa hàng.",
  },
  "/khuyen-mai": {
    label: "Khuyến mãi",
    title: "Khuyến mãi chăm sóc ô tô",
    description:
      "Các chương trình ưu đãi bảo dưỡng, chăm sóc và phụ kiện ô tô đang áp dụng tại Trạm dịch vụ Toàn Trung. Đặt lịch trước để giữ ưu đãi, cố vấn sẽ xác nhận khi bạn mang xe đến.",
  },
  "/our-work": { label: "Thành quả", title: "Thành quả" },
  "/news": { label: "Tin tức", title: "Tin tức từ DPAuto" },
  "/about": { label: "Giới thiệu", title: "Giới thiệu DPAuto" },
  "/contact": { label: "Liên hệ", title: "Liên hệ" },
  "/tra-cuu": {
    label: "Tra cứu tiến độ xe",
    title: "Tra cứu tiến độ xe",
    description:
      "Xem xe của anh/chị đang ở bước nào tại trạm dịch vụ: báo giá, thi công hay sẵn sàng bàn giao.",
  },
  "/privacy": { label: "Chính sách bảo mật", title: "Chính sách bảo mật" },
  "/terms": { label: "Điều khoản sử dụng", title: "Điều khoản dịch vụ" },
  "/chinh-sach-dat-lich": {
    label: "Chính sách đặt lịch",
    title: "Thông tin đặt lịch",
  },
};

/** Metadata defaults for publicMetadata(path, …). */
export const pageDefaultsFor = (path: string) => {
  const { title, description } = pageSeo[path];
  return description ? { title, description } : { title };
};
