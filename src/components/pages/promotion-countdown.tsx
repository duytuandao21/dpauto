"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  countdownParts,
  promotionSecondsLeft,
  promotionTime,
  SOON_SECONDS,
} from "@/lib/promotion-dates";

/** `now` is the server's render time: the first client render matches the (cached) HTML, then the visitor's clock takes over. */
type Timed = { startDate?: string; endDate?: string; now: number };

/** Runs `read` now and every second; re-renders only when the value changes. */
function useTicking<T extends string | number | boolean | null>(
  read: (now: number) => T,
  { startDate, endDate, now }: Timed,
): T {
  const [value, setValue] = useState(() => read(now));
  useEffect(() => {
    const tick = () => setValue(read(Date.now()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
    // `read` only depends on the dates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate]);
  return value;
}

/** Short wording: "Đến 31/12/2026" → "Còn 2 ngày 14 giờ" → "Còn 14:35:08" → "Đã kết thúc". */
export function PromotionTime({ onImage = false, ...p }: Timed & { onImage?: boolean }) {
  const text = useTicking((now) => promotionTime(p, now), p);
  if (!onImage) return <span className="promotion-time">{text}</span>;
  return (
    <span className="promotion-time promotion-card-time" data-soon={text.startsWith("Còn") || undefined}>
      {text}
    </span>
  );
}

/** Detail page clock; shown during the last 7 days of a running promotion. */
export function PromotionCountdown(p: Timed) {
  const left = useTicking((now) => promotionSecondsLeft(p, now), p);
  if (!left || left > SOON_SECONDS) return null;
  const units = ["Ngày", "Giờ", "Phút", "Giây"];
  return (
    <div className="promotion-countdown">
      <p>Ưu đãi kết thúc sau</p>
      <div className="promotion-countdown-units" role="timer">
        {countdownParts(left).map((n, i) => (
          <div key={units[i]}>
            <strong>{String(n).padStart(2, "0")}</strong>
            <span>{units[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Swaps the running content for the ended content the moment the promotion ends. */
export function PromotionSwitch({
  running = null,
  ended = null,
  ...p
}: Timed & { running?: ReactNode; ended?: ReactNode }) {
  return useTicking((now) => promotionSecondsLeft(p, now) === 0, p) ? ended : running;
}

/** Hides the booking button at the end without unmounting it: a booking form opened from it lives inside and stays open. */
export function PromotionBooking({ children, ...p }: Timed & { children: ReactNode }) {
  const ended = useTicking((now) => promotionSecondsLeft(p, now) === 0, p);
  // Ended before the page was rendered: nothing to keep.
  if (promotionSecondsLeft(p, p.now) === 0) return null;
  return <div style={{ display: ended ? "none" : "contents" }}>{children}</div>;
}
