import { test } from "node:test";
import assert from "node:assert/strict";
import { accessoryPrice } from "../src/lib/accessories.ts";

test("accessory price: versions at different prices read 'Từ'", () => {
  assert.equal(accessoryPrice({ price: 5490000 }), "5.490.000đ");
  assert.equal(accessoryPrice({ price: null }), "Liên hệ");
  const variants = [{ price: 6990000 }, { price: 7990000 }];
  assert.equal(accessoryPrice({ price: 6990000, variants }), "Từ 6.990.000đ");
  // Same price on every version, or one version: no "Từ".
  assert.equal(accessoryPrice({ price: 1, variants: [{ price: 1 }, { price: 1 }] }), "1đ");
  assert.equal(accessoryPrice({ price: 1, variants: [{ price: 1 }] }), "1đ");
});
