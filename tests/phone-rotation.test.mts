import test from "node:test";
import assert from "node:assert/strict";
import {
  advisorForSlot,
  nextSlotAt,
  rotationSlot,
  telHref,
  zaloHref,
} from "../src/lib/phone-rotation.ts";

const list = [
  { phone: "0901 111 111" },
  { phone: "0902 222 222", active: false },
  { phone: "0903 333 333", zalo: "0904 444 444" },
];
// 2026-12-01 05:59 and 06:00 Vietnam time (UTC+7).
const before = Date.UTC(2026, 10, 30, 22, 59),
  at = Date.UTC(2026, 10, 30, 23, 0);

test("slots change at 6h Vietnam time and cycle through active numbers only", () => {
  const a = rotationSlot(before, 6),
    b = rotationSlot(at, 6);
  assert.equal(b, a + 1);
  assert.equal(nextSlotAt(a, 6), at);
  assert.notEqual(advisorForSlot(list, a), advisorForSlot(list, b));
  assert.equal(advisorForSlot(list, a)?.phone !== "0902 222 222", true);
  assert.equal(advisorForSlot(list, b)?.phone !== "0902 222 222", true);
  assert.equal(advisorForSlot([], a), null);
  assert.equal(advisorForSlot([{ phone: " ", active: true }], a), null);
});

test("custom interval: 1 hour", () => {
  assert.equal(rotationSlot(at + 3_600_000, 1), rotationSlot(at, 1) + 1);
});

test("links", () => {
  assert.equal(telHref("0772 584 279"), "tel:+84772584279");
  assert.equal(zaloHref("0904 444 444"), "https://zalo.me/0904444444");
});
