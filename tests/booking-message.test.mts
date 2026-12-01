import test from "node:test";
import assert from "node:assert/strict";
import { bookingMessage } from "../src/lib/booking-message.ts";

test("full booking message", () => {
  assert.equal(
    bookingMessage({
      code: "DL-1234",
      name: "Nguyễn Văn A",
      phone: "0901 234 567",
      vehicle: "Toyota Vios · 51A-123.45",
      services: ["Bảo dưỡng định kỳ", "Vệ sinh họng nạp"],
      date: "Thứ Tư, 02/12/2026",
      period: "Buổi sáng",
      note: "Xe kêu ở gầm",
    }),
    [
      "Tôi vừa đặt lịch trên website:",
      "• Mã lịch hẹn: DL-1234",
      "• Khách hàng: Nguyễn Văn A – 0901 234 567",
      "• Xe: Toyota Vios · 51A-123.45",
      "• Dịch vụ: Bảo dưỡng định kỳ, Vệ sinh họng nạp",
      "• Ngày: Thứ Tư, 02/12/2026 – Buổi sáng",
      "• Ghi chú: Xe kêu ở gầm",
    ].join("\n"),
  );
});

test("empty code, vehicle and note lines are left out", () => {
  const text = bookingMessage({
    name: "B",
    phone: "0902",
    services: ["Rửa xe"],
    date: "Thứ Năm, 03/12/2026",
    period: "Buổi chiều",
    note: "  ",
  });
  assert.doesNotMatch(text, /Mã lịch hẹn|Xe:|Ghi chú/);
  assert.match(text, /• Ngày: Thứ Năm, 03\/12\/2026 – Buổi chiều$/);
});
