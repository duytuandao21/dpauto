import { test } from "node:test";
import assert from "node:assert/strict";
import { filterAccessories, searchText } from "../src/lib/accessories.ts";

const item = (id: string, name: string, brand: string, category: string) => ({
  id,
  name,
  brand,
  category,
  description: "",
  image: "",
});
const items = [
  item("a", "70mai A900 Ultra", "70mai", "Camera hành trình"),
  item("b", "Zestech C500", "Zestech", "Màn hình Android"),
  item("c", "Zestech TPMS", "Zestech", "Cảm biến áp suất lốp"),
];

test("accessory search ignores Vietnamese accents and case", () => {
  assert.equal(searchText("  Cảm Biến ÁP SUẤT  "), "cam bien ap suat");
  assert.equal(searchText("Đèn"), "den");
  assert.equal(filterAccessories({ query: "camera hanh trinh", items }).length, 1);
});

test("brand, category and search combine; sorting never drops items", () => {
  assert.deepEqual(
    filterAccessories({ brand: "Zestech", items }).map((p) => p.id),
    ["b", "c"],
  );
  assert.equal(
    filterAccessories({ brand: "Zestech", category: "Màn hình Android", items }).length,
    1,
  );
  assert.equal(filterAccessories({ brand: "Zestech", query: "tpms", items }).length, 1);
  const az = filterAccessories({ sort: "name-asc", items: [...items] });
  assert.equal(az.length, items.length);
  assert.equal(az[0].name, "70mai A900 Ultra");
  assert.equal(
    filterAccessories({ sort: "name-desc", items: [...items] })[0].name,
    az.at(-1)!.name,
  );
});
