// Website phone rotation: every N hours the whole site shows the next advisor's number.

export type AdvisorPhone = {
  name?: string;
  phone: string;
  /** Zalo number when it differs from the phone. */
  zalo?: string;
  /** Zalo Bot chat for new-booking alerts; admin only (the public feed drops it). */
  zaloChatId?: string;
  active?: boolean;
};

export const DEFAULT_ROTATION_HOURS = 6;
const HOUR = 3_600_000;
// Slots start at 0h, 6h, 12h, 18h Vietnam time (UTC+7), not at UTC midnight.
const VN_OFFSET = 7 * HOUR;

/** Index of the current time slot; every visitor gets the same one. */
export const rotationSlot = (now: number, hours = DEFAULT_ROTATION_HOURS) =>
  Math.floor((now + VN_OFFSET) / (Math.max(1, hours) * HOUR));

/** Start time (ms) of the slot after `slot`, to switch numbers on time while a page stays open. */
export const nextSlotAt = (slot: number, hours = DEFAULT_ROTATION_HOURS) =>
  (slot + 1) * Math.max(1, hours) * HOUR - VN_OFFSET;

/** The advisor on duty in this slot, or null when rotation has no active numbers. */
export function advisorForSlot(list: AdvisorPhone[] | undefined, slot: number) {
  const active = (list || []).filter((a) => a.active !== false && a.phone.trim());
  return active.length ? active[slot % active.length] : null;
}

/** "0772 584 279" → "tel:+84772584279". */
export const telHref = (phone: string) => {
  const digits = phone.replace(/[^\d+]/g, "");
  return `tel:${digits.startsWith("0") ? "+84" + digits.slice(1) : digits}`;
};

/** Zalo opens by the local number's digits. */
export const zaloHref = (phone: string) => `https://zalo.me/${phone.replace(/\D/g, "")}`;
