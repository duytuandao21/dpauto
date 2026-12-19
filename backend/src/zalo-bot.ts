import type { Config } from "./config";
import { Database, one, rows, sql } from "./database";
import { fail } from "./common";
import type { DeliveryResult, NotificationProvider } from "./notifications";

const HOUR = 3_600_000;
// Retries end within ~15 min; anything older is a backlog and must not spam the group.
const MAX_AGE = HOUR;

type Advisor = { name?: string; phone: string; active?: boolean; zaloChatId?: string };

/** Same slot rule as the website's src/lib/phone-rotation.ts, so the alert names whoever's number the customer saw. */
export function advisorOnDuty(
  settings: { phoneRotation?: boolean; phoneRotationHours?: number; advisorPhones?: Advisor[] } | null | undefined,
  at: number,
) {
  if (!settings?.phoneRotation) return null;
  const active = (settings.advisorPhones || []).filter((a) => a.active !== false && a.phone?.trim());
  if (!active.length) return null;
  const hours = Math.max(1, settings.phoneRotationHours || 6);
  return active[Math.floor((at + 7 * HOUR) / (hours * HOUR)) % active.length];
}

const vn = (o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", ...o });
const weekday = vn({ weekday: "long" }),
  day = vn({ day: "2-digit", month: "2-digit", year: "numeric" }),
  clock = vn({ hour: "2-digit", minute: "2-digit", hour12: false });
const periods: Record<string, string> = { MORNING: "Buổi sáng", AFTERNOON: "Buổi chiều" };

/** "+84329455541" → "0329 455 541"; anything unusual is left as stored. */
export function localPhone(phone?: string) {
  const p = (phone || "").replace(/\s/g, "").replace(/^\+84/, "0");
  return /^0\d{9}$/.test(p) ? `${p.slice(0, 4)} ${p.slice(4, 7)} ${p.slice(7)}` : phone || "";
}

/** Same rule as src/lib/advisor/formats.ts formatPlate: "51M79631" → "51M-796.31". */
export function formatPlate(value?: string) {
  const plate = (value || "").trim().toUpperCase(),
    compact = plate.replace(/[\s.-]/g, "");
  const current = /^(\d{2}[A-Z]{1,2}\d?)(\d{3})(\d{2})$/.exec(compact);
  if (current) return `${current[1]}-${current[2]}.${current[3]}`;
  const old = /^(\d{2}[A-Z]{1,2})(\d{4})$/.exec(compact);
  return old ? `${old[1]}-${old[2]}` : plate;
}

// Keep in sync with src/lib/zalo-template.ts (admin preview).
export const DEFAULT_TEMPLATE = [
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
export const TEMPLATE_VARS = [
  "phu_trach",
  "ma_lich",
  "ten_khach",
  "sdt_khach",
  "zalo_khach",
  "xe",
  "dong_xe",
  "bien_so",
  "dich_vu",
  "ngay",
  "buoi",
  "ghi_chu",
  "link",
] as const;
type Vars = Record<(typeof TEMPLATE_VARS)[number], string>;

// Customer text must not switch Zalo Markdown on or off (bold, colour tags, escapes).
const clean = (v?: string | null) => (v || "").replace(/[*_~`{}\\]/g, "").replace(/\s+/g, " ").trim();

/** Fills {variables}; a line whose variables are all empty is dropped, as in the default message. */
export function renderTemplate(template: string | undefined, vars: Vars) {
  const known = (k: string): k is keyof Vars => (TEMPLATE_VARS as readonly string[]).includes(k);
  return (template?.trim() ? template : DEFAULT_TEMPLATE)
    .split("\n")
    .flatMap((line) => {
      const used = [...line.matchAll(/\{([a-z_]+)\}/g)].map((m) => m[1]).filter(known);
      if (used.length && used.every((k) => !vars[k])) return [];
      return [line.replace(/\{([a-z_]+)\}/g, (m, k) => (known(k) ? vars[k] : m))];
    })
    .join("\n")
    .slice(0, 2000); // Zalo Bot text limit
}

export function bookingVars(b: {
  code: string;
  name?: string;
  phone?: string;
  model?: string;
  plate?: string;
  services: string[];
  start: Date;
  period?: string | null;
  note?: string | null;
  advisor?: Advisor | null;
  link: string;
}): Vars {
  const model = clean(b.model),
    plate = clean(formatPlate(b.plate)),
    phone = localPhone(b.phone);
  return {
    phu_trach: clean(b.advisor && [b.advisor.name, b.advisor.phone].filter(Boolean).join(" – ")),
    ma_lich: clean(b.code),
    ten_khach: clean(b.name),
    sdt_khach: clean(phone),
    // zalo.me opens a chat by the local number's digits (works if the customer allows lookup by phone).
    zalo_khach: /^0\d{9}$/.test(phone.replace(/\s/g, "")) ? `https://zalo.me/${phone.replace(/\s/g, "")}` : "",
    xe: [model, plate].filter(Boolean).join(" · "),
    dong_xe: model,
    bien_so: plate,
    dich_vu: clean(b.services.join(", ")),
    ngay: `${weekday.format(b.start).replace(/^t/, "T")}, ${day.format(b.start)}`,
    buoi: (b.period && periods[b.period]) || clock.format(b.start),
    ghi_chu: clean(b.note),
    link: b.link,
  };
}

async function call(config: Config, method: string, body: object, timeoutMs = 15000) {
  const res = await fetch(`https://bot-api.zaloplatforms.com/bot${config.zaloBot.token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = (await res.json().catch(() => null)) as { ok?: boolean; result?: unknown; error_code?: number } | null;
  // The token is never part of the error.
  if (!data?.ok) throw Error(`ZALO_BOT_${data?.error_code ?? res.status}`);
  return data.result;
}
const send = (config: Config, chatId: string, text: string) =>
  call(config, "sendMessage", { chat_id: chatId, text, parse_mode: "markdown" });

/** Chats for one alert. An advisor without a chat id falls back to the group, so no booking goes unseen. */
export function alertTargets(target: string | undefined, groupId: string, advisorChat?: string) {
  const advisor = target !== "GROUP" ? advisorChat?.trim() || "" : "";
  const group = target !== "ADVISOR" || !advisor ? groupId : "";
  return [...new Set([group, advisor].filter(Boolean))];
}

const notConfigured = () =>
  fail(409, "ZALO_BOT_NOT_CONFIGURED", "Chưa cấu hình ZALO_BOT_TOKEN trong .env của backend.");

/** Admin "Gửi tin thử": the unsaved template with sample data, to one advisor's chat or the group. */
export async function sendTestMessage(config: Config, template?: string, chatId?: string) {
  if (!config.zaloBot.token) notConfigured();
  const to = chatId?.trim() || config.zaloBot.chatId;
  if (!to) fail(409, "ZALO_BOT_NO_CHAT", "Chưa có mã chat: điền mã chat nhóm ở tab Thông báo Zalo (hoặc ZALO_BOT_CHAT_ID trong .env).");
  const now = new Date();
  const text = renderTemplate(
    template,
    bookingVars({
      code: "DP-DV-TEST",
      name: "Khách thử",
      phone: "+84900000000",
      model: "Toyota Vios",
      plate: "51A12345",
      services: ["Bảo dưỡng định kỳ"],
      start: new Date(+now + 24 * HOUR),
      period: "MORNING",
      note: "Tin nhắn thử từ trang quản trị",
      advisor: { name: "Cố vấn", phone: "0900 000 000" },
      link: `${config.origin}/co-van/lich-hen`,
    }),
  );
  try {
    await send(config, to, "[TIN THỬ]\n" + text);
  } catch (e) {
    fail(502, "ZALO_BOT_FAILED", `Zalo từ chối tin nhắn (${(e as Error).message}). Kiểm tra token, mã chat và mẫu tin.`);
  }
  return { sent: true };
}

/** People/groups that recently messaged the bot, so the admin can pick an advisor's chat id. */
export async function recentChats(config: Config) {
  if (!config.zaloBot.token) notConfigured();
  const found = new Map<string, { chatId: string; name: string; type: string; text: string }>();
  try {
    // Match the CLI's long poll, then collect queued chats without another long wait.
    for (let i = 0; i < 10; i++) {
      const seconds = i === 0 ? 30 : 1;
      const r = (await call(config, "getUpdates", { timeout: String(seconds) }, (seconds + 5) * 1000)) as {
        message?: { chat?: { id?: string; chat_type?: string }; from?: { display_name?: string }; text?: string };
      } | null;
      const m = r?.message;
      if (!r) break;
      if (!m?.chat?.id) continue;
      found.set(m.chat.id, {
        chatId: m.chat.id,
        name: m.from?.display_name || "",
        type: m.chat.chat_type || "",
        text: (m.text || "").slice(0, 80),
      });
    }
  } catch (e) {
    // 408 = no new message within the timeout.
    if (!found.size && !/ZALO_BOT_408/.test((e as Error).message))
      fail(502, "ZALO_BOT_FAILED", `Không đọc được tin nhắn của bot (${(e as Error).message}).`);
  }
  return { chats: [...found.values()] };
}

/** Posts website bookings to the group (admin setting, else ZALO_BOT_CHAT_ID) and/or the advisor on duty; other events are skipped. */
export class ZaloBotAdapter implements NotificationProvider {
  constructor(
    readonly db: Database,
    readonly config: Config,
  ) {}
  async deliver(event: { eventKey: string; subjectType: string; subjectId: string }): Promise<DeliveryResult> {
    if (!this.config.zaloBot.token) return { status: "BLOCKED", code: "PROVIDER_NOT_CONFIGURED" };
    if (event.subjectType !== "booking") return { status: "PROCESSED", code: "SKIPPED" };
    const b = await one(
      this.db.db,
      sql`SELECT b.*,e.occurred_at FROM booking_events e JOIN bookings b ON b.id=e.booking_id
        WHERE e.id::text=${event.eventKey} AND e.type='BOOKING_CREATED' AND b.source='WEBSITE'`,
    );
    if (!b) return { status: "PROCESSED", code: "SKIPPED" };
    if (+this.config.now() - +new Date(b.occurred_at) > MAX_AGE) return { status: "PROCESSED", code: "STALE" };
    const services = await rows(
      this.db.db,
      sql`SELECT service_name_snapshot AS name FROM booking_services WHERE booking_id=${b.id} ORDER BY sequence_no`,
    );
    const settings = (
      await one(
        this.db.db,
        sql`SELECT r.payload FROM cms_documents d JOIN cms_revisions r ON r.id=d.published_revision_id
          WHERE d.station_id=${b.station_id} AND d.kind='SETTINGS' AND d.key='site' AND d.deleted_at IS NULL`,
      )
    )?.payload;
    const advisor = advisorOnDuty(settings, +new Date(b.occurred_at));
    const group = settings?.zaloGroupChatId?.trim() || this.config.zaloBot.chatId;
    const targets = alertTargets(settings?.zaloTarget, group, advisor?.zaloChatId);
    if (!targets.length) return { status: "BLOCKED", code: "NO_CHAT" };
    const text = renderTemplate(
      settings?.zaloTemplate,
      bookingVars({
        code: b.code,
        name: b.contact_snapshot?.name,
        phone: b.contact_snapshot?.phone,
        model: b.vehicle_snapshot?.model,
        plate: b.vehicle_snapshot?.plate,
        services: services.map((s) => s.name),
        start: new Date(b.scheduled_start_at),
        period: b.requested_period,
        note: b.customer_note,
        advisor,
        link: `${this.config.origin}/co-van/lich-hen/${b.id}`,
      }),
    );
    const sent = await Promise.allSettled(targets.map((chat) => send(this.config, chat, text)));
    // Retry only when nothing arrived; retrying after a partial success would post the group message twice.
    if (sent.every((r) => r.status === "rejected")) throw Error("ZALO_BOT_FAILED");
    return sent.some((r) => r.status === "rejected")
      ? { status: "PROCESSED", code: "PARTIAL" }
      : { status: "PROCESSED" };
  }
}
