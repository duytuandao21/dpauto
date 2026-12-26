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
/** The website counts down during the last 7 days. */
export const SOON_SECONDS = 7 * 86_400;
/** Whole seconds until the end date is over in Vietnam: 0 once ended; null before the start or without an end date. */
export function promotionSecondsLeft(p: { startDate?: string; endDate?: string }, now: number) {
  if (!p.endDate) return null;
  const end = Date.parse(p.endDate) + DAY - 7 * 3_600_000;
  if (now >= end) return 0;
  return p.startDate && vnToday(now) < p.startDate ? null : Math.ceil((end - now) / 1000);
}
/** [days, hours, minutes, seconds] */
export const countdownParts = (s: number) => [
  Math.floor(s / 86_400),
  Math.floor(s / 3600) % 24,
  Math.floor(s / 60) % 60,
  s % 60,
];
/** Website cards: "Đến 31/12/2026", "Còn 2 ngày 14 giờ", "Còn 14:35:08", "Đã kết thúc". */
export function promotionTime(p: { startDate?: string; endDate?: string }, now: number) {
  const left = promotionSecondsLeft(p, now);
  if (left === 0) return "Đã kết thúc";
  if (left === null || left > SOON_SECONDS) return promotionWhen(p, vnToday(now));
  const [d, ...clock] = countdownParts(left);
  if (d) return `Còn ${d} ngày${clock[0] ? ` ${clock[0]} giờ` : ""}`;
  return `Còn ${clock.map((n) => String(n).padStart(2, "0")).join(":")}`;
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
