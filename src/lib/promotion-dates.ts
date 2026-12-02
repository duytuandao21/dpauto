// Promotion dates are Vietnam days (YYYY-MM-DD). Pure, so tests can import it directly.
const DAY = 86_400_000;
/** Today in Vietnam (UTC+7) as YYYY-MM-DD; promotion dates are Vietnam days. */
export const vnToday = (now = Date.now()) =>
  new Date(now + 7 * 3_600_000).toISOString().slice(0, 10);
export const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
/** "2026-12-31" → "31/12/2026". */
export const vnDate = (d: string) => d.split("-").reverse().join("/");

export type PromotionState = "upcoming" | "active" | "ended";
export function promotionStatus(
  p: { startDate?: string; endDate?: string },
  today = vnToday(),
) {
  const state: PromotionState =
    p.startDate && today < p.startDate
      ? "upcoming"
      : p.endDate && today > p.endDate
        ? "ended"
        : "active";
  /** Days left including today; null without an end date. */
  const daysLeft = state === "active" && p.endDate ? days(today, p.endDate) + 1 : null;
  return { state, daysLeft, endsSoon: daysLeft !== null && daysLeft <= 3 };
}
/** Card/detail wording: "Còn 3 ngày (đến 31/12/2026)", "Từ 15/12/2026", "Đã kết thúc 30/11/2026". */
export function promotionWhen(p: { startDate?: string; endDate?: string }, today = vnToday()) {
  const s = promotionStatus(p, today);
  if (s.state === "upcoming") return `Từ ${vnDate(p.startDate!)}`;
  if (s.state === "ended") return `Đã kết thúc ${vnDate(p.endDate!)}`;
  if (!p.endDate) return "Đang diễn ra";
  if (s.daysLeft === 1) return `Hôm nay là ngày cuối (${vnDate(p.endDate)})`;
  return s.endsSoon
    ? `Còn ${s.daysLeft} ngày (đến ${vnDate(p.endDate)})`
    : `Đến ${vnDate(p.endDate)}`;
}
/** "01/12/2026 – 31/12/2026", open ends allowed. */
export const promotionPeriod = (p: { startDate?: string; endDate?: string }) =>
  p.startDate && p.endDate
    ? `${vnDate(p.startDate)} – ${vnDate(p.endDate)}`
    : p.endDate
      ? `Đến hết ${vnDate(p.endDate)}`
      : p.startDate
        ? `Từ ${vnDate(p.startDate)}`
        : "Đang áp dụng";
