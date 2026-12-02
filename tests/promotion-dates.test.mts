import test from "node:test";
import assert from "node:assert/strict";
import {
  promotionPeriod,
  promotionStatus,
  promotionWhen,
  vnToday,
} from "../src/lib/promotion-dates.ts";

const p = { startDate: "2026-12-01", endDate: "2026-12-31" };

test("status follows Vietnam days, end date inclusive", () => {
  assert.equal(promotionStatus(p, "2026-11-30").state, "upcoming");
  assert.equal(promotionStatus(p, "2026-12-01").state, "active");
  assert.equal(promotionStatus(p, "2026-12-31").state, "active");
  assert.equal(promotionStatus(p, "2027-01-01").state, "ended");
  assert.equal(promotionStatus({}, "2026-12-15").state, "active");
  // 17:00 UTC on 30/11 is already 01/12 in Vietnam.
  assert.equal(vnToday(Date.parse("2026-11-30T17:00:00Z")), "2026-12-01");
});

test("wording on cards", () => {
  assert.equal(promotionWhen(p, "2026-11-20"), "Từ 01/12/2026");
  assert.equal(promotionWhen(p, "2026-12-10"), "Đến 31/12/2026");
  assert.equal(promotionWhen(p, "2026-12-29"), "Còn 3 ngày (đến 31/12/2026)");
  assert.equal(promotionWhen(p, "2026-12-31"), "Hôm nay là ngày cuối (31/12/2026)");
  assert.equal(promotionWhen(p, "2027-01-02"), "Đã kết thúc 31/12/2026");
  assert.equal(promotionWhen({}, "2027-01-02"), "Đang diễn ra");
  assert.equal(promotionPeriod(p), "01/12/2026 – 31/12/2026");
});
