// Admin preview of the Zalo Bot new-booking message. Keep in sync with backend/src/zalo-bot.ts.

export const DEFAULT_ZALO_TEMPLATE = [
  "🗓 **LỊCH HẸN MỚI TỪ WEBSITE**",
  "• Phụ trách: **{phu_trach}**",
  "• Mã lịch hẹn: {ma_lich}",
  "• Khách hàng: **{ten_khach}** – {sdt_khach}",
  "• Xe: {xe}",
  "• Dịch vụ: {dich_vu}",
  "• Ngày: **{ngay} – {buoi}**",
  "• Ghi chú: {ghi_chu}",
  "💬 Nhắn Zalo khách: {zalo_khach}",
  "👉 Mở lịch hẹn: {link}",
].join("\n");

/** Variable, label in the admin, sample value for the preview. */
export const ZALO_VARS = [
  ["phu_trach", "Cố vấn đang trực", "Đạt – 0772 440 679"],
  ["ma_lich", "Mã lịch hẹn", "DP-DV30112026-003"],
  ["ten_khach", "Tên khách", "Nguyễn Văn A"],
  ["sdt_khach", "SĐT khách", "0901 234 567"],
  ["zalo_khach", "Link Zalo của khách", "https://zalo.me/0901234567"],
  ["xe", "Xe (dòng xe · biển số)", "Toyota Vios · 51A-123.45"],
  ["dong_xe", "Dòng xe", "Toyota Vios"],
  ["bien_so", "Biển số", "51A-123.45"],
  ["dich_vu", "Dịch vụ", "Bảo dưỡng định kỳ, Vệ sinh họng nạp"],
  ["ngay", "Ngày hẹn", "Thứ Ba, 01/12/2026"],
  ["buoi", "Buổi", "Buổi sáng"],
  ["ghi_chu", "Ghi chú của khách", "Xe kêu ở gầm"],
  ["link", "Link mở lịch hẹn", "https://…/co-van/lich-hen/…"],
] as const;

const samples: Record<string, string> = Object.fromEntries(ZALO_VARS.map(([k, , v]) => [k, v]));

/** Same filling as the backend, with sample data. */
export function previewZaloTemplate(template?: string) {
  return (template?.trim() ? template : DEFAULT_ZALO_TEMPLATE)
    .replace(/\{([a-z_]+)\}/g, (m, k) => samples[k] ?? m)
    .slice(0, 2000);
}
