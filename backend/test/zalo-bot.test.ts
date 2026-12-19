import test from "node:test";
import assert from "node:assert/strict";
import { advisorOnDuty, alertTargets, bookingVars, formatPlate, localPhone, recentChats, renderTemplate } from "../src/zalo-bot";
import { loadConfig } from "../src/config";

const botConfig = loadConfig({
  DATABASE_URL: "postgresql://localhost/test",
  APP_ORIGIN: "https://example.vn",
  API_SECRET: "a".repeat(48),
  ZALO_BOT_TOKEN: "test",
});

test("admin waits for a Zalo message, skips unrelated events and keeps the latest group reply", async (t) => {
  const group = { chat: { id: "g", chat_type: "GROUP" }, from: { display_name: "A" } };
  const events = [
    { event_name: "other" },
    { message: { ...group, text: "first" } },
    { message: { ...group, text: "last" } },
  ];
  const waits: string[] = [];
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    waits.push(JSON.parse(String(init.body)).timeout);
    return Response.json(events.length ? { ok: true, result: events.shift() } : { ok: false, error_code: 408 });
  });
  assert.deepEqual(await recentChats(botConfig), {
    chats: [{ chatId: "g", type: "GROUP", name: "A", text: "last" }],
  });
  assert.deepEqual(waits, ["30", "1", "1", "1"]);
});

test("admin distinguishes an empty Zalo poll from a bot error", async (t) => {
  let code = 408;
  t.mock.method(globalThis, "fetch", async () => Response.json({ ok: false, error_code: code }));
  assert.deepEqual(await recentChats(botConfig), { chats: [] });
  code = 401;
  await assert.rejects(recentChats(botConfig), { code: "ZALO_BOT_FAILED" });
});

const vars = bookingVars({
  code: "DP-DV02122026-001",
  name: "Nguyễn **Văn** A",
  phone: "+84901234567",
  model: "Toyota Vios",
  plate: "51A12345",
  services: ["Bảo dưỡng định kỳ", "Rửa xe"],
  start: new Date("2026-12-02T01:00:00Z"), // 8h Vietnam time
  period: "MORNING",
  note: " ",
  advisor: { name: "Vân Anh", phone: "0772 584 279" },
  link: "https://example.vn/co-van/lich-hen/x",
});

test("default template: markdown kept, customer markup stripped, empty lines dropped", () => {
  assert.equal(
    renderTemplate(undefined, vars),
    [
      "🗓 **LỊCH HẸN MỚI TỪ WEBSITE**",
      "• Phụ trách: **Vân Anh – 0772 584 279**",
      "• Mã lịch hẹn: DP-DV02122026-001",
      "• Khách hàng: **Nguyễn Văn A** – 0901 234 567",
      "• Xe: Toyota Vios · 51A-123.45",
      "• Dịch vụ: Bảo dưỡng định kỳ, Rửa xe",
      "• Ngày: **Thứ Tư, 02/12/2026 – Buổi sáng**",
      "💬 Nhắn Zalo khách: https://zalo.me/0901234567",
      "👉 Mở lịch hẹn: https://example.vn/co-van/lich-hen/x",
    ].join("\n"),
  );
});

test("custom template keeps colour tags and unknown braces", () => {
  assert.equal(
    renderTemplate("{red}{ma_lich}{/red} {bien_so}\nGhi chú: {ghi_chu}\n{khac}", vars),
    "{red}DP-DV02122026-001{/red} 51A-123.45\n{khac}",
  );
});

test("alert targets: group, advisor, both, and group fallback", () => {
  assert.deepEqual(alertTargets(undefined, "g", "a"), ["g", "a"]);
  assert.deepEqual(alertTargets("BOTH", "g", undefined), ["g"]);
  assert.deepEqual(alertTargets("GROUP", "g", "a"), ["g"]);
  assert.deepEqual(alertTargets("ADVISOR", "g", "a"), ["a"]);
  assert.deepEqual(alertTargets("ADVISOR", "g", " "), ["g"]);
  assert.deepEqual(alertTargets("BOTH", "", "a"), ["a"]);
  assert.deepEqual(alertTargets("GROUP", "", "a"), []);
});

test("plate format matches the advisor app", () => {
  assert.equal(formatPlate("51m79631"), "51M-796.31");
  assert.equal(formatPlate("51A1234"), "51A-1234");
  assert.equal(formatPlate("XE-CHUA-CAP"), "XE-CHUA-CAP");
});

test("local phone format", () => {
  assert.equal(localPhone("+84329455541"), "0329 455 541");
  assert.equal(localPhone("0772584279"), "0772 584 279");
  assert.equal(localPhone("1900 1234"), "1900 1234");
});

test("advisor on duty follows the website rotation slots", () => {
  const settings = {
    phoneRotation: true,
    phoneRotationHours: 6,
    advisorPhones: [
      { name: "A", phone: "1" },
      { name: "off", phone: "2", active: false },
      { name: "B", phone: "3" },
    ],
  };
  const at = (iso: string) => +new Date(iso);
  // Slots start at 0h Vietnam time = 17:00 UTC the day before.
  const first = advisorOnDuty(settings, at("2026-12-01T17:00:00Z"))!.name,
    next = advisorOnDuty(settings, at("2026-12-01T23:00:00Z"))!.name;
  assert.notEqual(first, next);
  assert.deepEqual([first, next].sort(), ["A", "B"]);
  assert.equal(advisorOnDuty({ ...settings, phoneRotation: false }, at("2026-12-01T17:00:00Z")), null);
});
