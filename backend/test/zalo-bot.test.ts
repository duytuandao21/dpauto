import test from "node:test";
import assert from "node:assert/strict";
import { advisorOnDuty, alertTargets, bookingVars, formatPlate, localPhone, renderTemplate } from "../src/zalo-bot";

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
