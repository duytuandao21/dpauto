import test from "node:test";
import assert from "node:assert/strict";
import {
  defaultSeoTitle,
  openingHours,
  productSeoChecks,
  seoChecks,
} from "../src/lib/service-seo.ts";

test("default title carries the year", () => {
  assert.equal(defaultSeoTitle("Phủ ceramic", 2026), "Phủ ceramic – Bảng giá 2026");
});

test("opening hours: Vietnamese labels to schema.org, closed days dropped", () => {
  assert.deepEqual(
    openingHours([
      { label: "Thứ Hai – Thứ Sáu", value: "08:00 – 18:00" },
      { label: "Thứ Bảy", value: "8h00 - 12h00" },
      { label: "Chủ Nhật", value: "Nghỉ" },
      { label: "Ngày lễ", value: "08:00 – 12:00" },
    ]),
    ["Mo-Fr 08:00-18:00", "Sa 08:00-12:00"],
  );
});

test("seo checks: keyword matched without accents, body outline read", () => {
  const body = {
    type: "doc",
    content: [
      { type: "heading", content: [{ type: "text", text: "Bảng giá bảo dưỡng ô tô" }] },
      {
        type: "paragraph",
        content: [
          { type: "text", text: "Bảo dưỡng ô tô định kỳ tại xưởng, " },
          { type: "text", text: "đặt lịch", marks: [{ type: "link", attrs: { href: "/dich-vu" } }] },
        ],
      },
      { type: "image", attrs: { alt: "" } },
    ],
  };
  const checks = seoChecks({
    keyword: "bao duong o to",
    title: "Bảo dưỡng ô tô định kỳ – Bảng giá 2026",
    description: "ngắn",
    slug: "bao-duong-o-to-dinh-ky",
    body,
    faqCount: 3,
    hasBanner: false,
  });
  const ok = (text: string) => checks.find((c) => c.text.startsWith(text))?.ok;
  assert.equal(ok("Tiêu đề"), true);
  assert.equal(ok("Mô tả"), false);
  assert.equal(ok("Từ khoá có trong tiêu đề SEO"), true);
  assert.equal(ok("Từ khoá có trong mô tả"), false);
  assert.equal(ok("Từ khoá có trong đường dẫn"), true);
  assert.equal(ok("Từ khoá có trong đoạn đầu bài"), true);
  assert.equal(ok("Từ khoá có trong ít nhất một tiêu đề"), true);
  assert.equal(ok("1 / 1 ảnh"), false);
  assert.equal(ok("Có link"), true);
  assert.equal(ok("3 câu hỏi"), true);
  assert.equal(ok("Có ảnh banner"), false);
});

test("extra JSON-LD: script wrapper stripped, @type required, context added", async () => {
  const { parseJsonLd } = await import("../src/lib/service-seo.ts");
  assert.deepEqual(parseJsonLd(""), { blocks: [] });
  assert.deepEqual(
    parseJsonLd('<script type="application/ld+json">{"@type":"VideoObject","name":"A"}</script>'),
    { blocks: [{ "@context": "https://schema.org", "@type": "VideoObject", name: "A" }] },
  );
  assert.ok(parseJsonLd('{"@type": "A",}').error);
  assert.ok(parseJsonLd('[{"@type":"A"},{"name":"no type"}]').error);
  assert.ok(parseJsonLd("[]").error);
  assert.ok(parseJsonLd('"text"').error);
});

test("product seo checks: keyword, photos, price and detail blocks", () => {
  const ok = (list: { ok: boolean; text: string }[], text: string) =>
    list.find((c) => c.text.startsWith(text))?.ok;
  const base = {
    keyword: "camera hanh trinh 70mai",
    title: "Camera hành trình 70mai A810 4K chính hãng | DPAuto",
    description:
      "Camera hành trình 70mai A810 quay 4K, GPS, xem qua app; lắp tận nơi và bảo hành chính hãng tại DPAuto.",
    slug: "camera-hanh-trinh-70mai-a810",
    body: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Camera hành trình 70mai A810 " },
            { type: "text", text: "lắp đặt", marks: [{ type: "link", attrs: { href: "/dich-vu/lap-camera" } }] },
          ],
        },
        { type: "image", attrs: { alt: "" } },
      ],
    },
    photoCount: 3,
    hasPrice: true,
    hasBrand: true,
    hasCategory: true,
    highlightCount: 3,
    specCount: 2,
    faqCount: 0,
  };
  const checks = productSeoChecks(base);
  assert.equal(ok(checks, "Từ khoá có trong tiêu đề"), true);
  assert.equal(ok(checks, "Từ khoá có trong đường dẫn"), true);
  assert.equal(ok(checks, "Từ khoá có trong phần Giới thiệu"), true);
  assert.equal(ok(checks, "Giới thiệu có link"), true);
  assert.equal(ok(checks, "3 ảnh sản phẩm"), true);
  assert.equal(ok(checks, "1 / 1 ảnh trong Giới thiệu"), false);
  assert.equal(ok(checks, "Có giá bán"), true);
  assert.equal(ok(checks, "2 thông số"), false);
  assert.equal(ok(checks, "0 câu hỏi"), false);
  const bare = productSeoChecks({ ...base, keyword: "", body: undefined, hasPrice: false, hasBrand: false });
  assert.equal(ok(bare, "Chưa nhập từ khoá"), false);
  assert.equal(ok(bare, "Có giá bán"), false);
  assert.equal(ok(bare, "Đã chọn thương hiệu"), false);
  assert.equal(bare.some((c) => c.text.includes("ảnh trong Giới thiệu")), false);
});

test("seo checks: articles leave out the FAQ and banner checks", () => {
  const base = { keyword: "", title: "Tiêu đề", description: "", slug: "bai-viet" };
  const article = seoChecks(base).map((c) => c.text);
  assert.equal(article.some((t) => t.includes("FAQ") || t.includes("banner")), false);
  const service = seoChecks({ ...base, faqCount: 0, hasBanner: false }).map((c) => c.text);
  assert.ok(service.includes("0 câu hỏi FAQ (nên từ 3)"));
  assert.ok(service.includes("Có ảnh banner riêng"));
});
