"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { defaultServices } from "@/lib/cms-defaults";
import { promotionStatus, promotionWhen } from "@/lib/promotion-dates";
import { seoChecks } from "@/lib/service-seo";
import { DocumentEditor } from "../editor";
import { ImageField, Repeater } from "../fields";
import { ContentList, useRows } from "../list";
import { RichText } from "../rich-text";
import { Badge, Card, Field, Input, Switch, Tabs, Textarea, TextLine } from "../ui";
import type { Payload } from "../data";
import { SeoFields } from "./seo";

const tone = { upcoming: "info", active: "success", ended: "neutral" } as const;
const stateText = { upcoming: "Sắp diễn ra", active: "Đang chạy", ended: "Đã kết thúc" };

export function PromotionsList() {
  return (
    <ContentList
      kind="PROMOTION"
      title="Khuyến mãi"
      description="Chương trình ưu đãi ở trang Khuyến mãi. Chương trình tự hiện từ ngày bắt đầu và tự chuyển sang “Đã kết thúc” sau ngày kết thúc."
      basePath="/admin/khuyen-mai"
      icon="star"
      noun="chương trình"
      newLabel="Thêm khuyến mãi"
      defaults={[]}
      columns={[
        {
          label: "Thời gian",
          cell: (r) => {
            const s = promotionStatus(r.meta);
            return (
              <>
                <Badge tone={s.endsSoon ? "warn" : tone[s.state]}>
                  {s.endsSoon ? "Sắp hết hạn" : stateText[s.state]}
                </Badge>{" "}
                <small className="cms-help">{promotionWhen(r.meta)}</small>
              </>
            );
          },
          filter: (r) => stateText[promotionStatus(r.meta).state],
        },
        {
          label: "Ưu đãi",
          cell: (r) => r.meta.badge || "—",
        },
      ]}
    />
  );
}

/** One line per item, kept as typed so Enter works mid-edit. */
function LinesField({
  label,
  help,
  value,
  disabled,
  onChange,
}: {
  label: string;
  help: string;
  value: string[];
  disabled: boolean;
  onChange: (lines: string[] | undefined) => void;
}) {
  const [text, setText] = useState(value.join("\n"));
  return (
    <Field label={label} help={help} wide>
      <Textarea
        rows={6}
        disabled={disabled}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          const lines = e.target.value
            .split(/\r?\n/)
            .map((l) => l.trim().slice(0, 300))
            .filter(Boolean)
            .slice(0, 30);
          onChange(lines.length ? lines : undefined);
        }}
      />
    </Field>
  );
}

export function PromotionEditor({ slug }: { slug: string | null }) {
  const [tab, setTab] = useState<"info" | "offer" | "body" | "faq" | "seo">(
    // Admin › SEO links straight to the SEO tab.
    useSearchParams().get("tab") === "seo" ? "seo" : "info",
  );
  const { rows: services } = useRows("SERVICE", defaultServices);
  return (
    <DocumentEditor
      kind="PROMOTION"
      docKey={slug}
      basePath="/admin/khuyen-mai"
      back={{ href: "/admin/khuyen-mai", label: "Khuyến mãi" }}
      title={(p) => p.title}
      description="Thông tin thẻ, thời gian, điều kiện, dịch vụ áp dụng, bài viết, câu hỏi và SEO của chương trình."
      defaults={null}
      previewPath={(k) => `/khuyen-mai/${k}`}
      render={({ payload: p, set, disabled }) => {
        const up = (patch: Payload) => set(patch);
        const chosen = (p.services || []) as string[];
        const checks = seoChecks({
          keyword: p.seoKeyword,
          title: (p.seoTitle || `${p.title || ""} – Khuyến mãi`),
          description: String(p.seoDescription || p.description || ""),
          slug: slug || "",
          body: p.body,
          faqCount: (p.faq || []).length,
          hasBanner: !!(p.banner || p.image),
        });
        return (
          <Card pad>
            <Tabs
              label="Phần nội dung chương trình"
              value={tab}
              onChange={setTab}
              items={[
                { value: "info", label: "Thông tin" },
                { value: "offer", label: "Điều kiện & dịch vụ" },
                { value: "body", label: "Bài viết" },
                { value: "faq", label: `FAQ (${p.faq?.length || 0})` },
                {
                  value: "seo",
                  label: `SEO (${checks.filter((x) => x.ok).length}/${checks.length})`,
                },
              ]}
            />
            <div className="cms-form-grid">
              {tab === "info" && (
                <>
                  <Field label="Tên chương trình" wide>
                    <TextLine
                      required
                      maxLength={180}
                      disabled={disabled}
                      value={p.title || ""}
                      onChange={(e) => up({ title: e.target.value })}
                    />
                  </Field>
                  <Field
                    label="Nhãn ưu đãi"
                    help="Chữ ngắn nổi bật trên thẻ, ví dụ “−20%”, “Tặng rửa xe”, “Đồng giá 399K”."
                  >
                    <Input
                      maxLength={40}
                      disabled={disabled}
                      value={p.badge || ""}
                      onChange={(e) => up({ badge: e.target.value || undefined })}
                    />
                  </Field>
                  <Field label="Ghim lên đầu">
                    <Switch
                      label="Hiện trước các chương trình khác"
                      checked={!!p.pinned}
                      disabled={disabled}
                      onChange={(on) => up({ pinned: on || undefined })}
                    />
                  </Field>
                  <Field label="Ngày bắt đầu" help="Để trống: hiện ngay khi lưu.">
                    <Input
                      type="date"
                      disabled={disabled}
                      value={p.startDate || ""}
                      onChange={(e) => up({ startDate: e.target.value || undefined })}
                    />
                  </Field>
                  <Field
                    label="Ngày kết thúc"
                    help="Áp dụng hết ngày này (giờ Việt Nam). Để trống: chạy đến khi bạn ẩn chương trình."
                  >
                    <Input
                      type="date"
                      min={p.startDate || undefined}
                      disabled={disabled}
                      value={p.endDate || ""}
                      onChange={(e) => up({ endDate: e.target.value || undefined })}
                    />
                  </Field>
                  <Field
                    label="Mô tả ngắn"
                    help="Hiện trên thẻ chương trình và kết quả tìm kiếm."
                    wide
                  >
                    <Textarea
                      maxLength={1000}
                      disabled={disabled}
                      value={p.description || ""}
                      onChange={(e) => up({ description: e.target.value })}
                    />
                  </Field>
                  <ImageField
                    label="Ảnh thẻ"
                    help="Ảnh trên thẻ ở trang Khuyến mãi, nên tỉ lệ 3:2 (ví dụ 1200×800), nội dung chính ở giữa ảnh. Để trống sẽ dùng ảnh banner."
                    value={p.image}
                    disabled={disabled}
                    onChange={(image) => up({ image })}
                  />
                  <ImageField
                    label="Ảnh banner"
                    help="Ảnh ngang tỉ lệ 12:5 (ví dụ 1920×800), đặt chữ quan trọng ở giữa ảnh. Dùng ở đầu trang chi tiết và trình chiếu trên trang Khuyến mãi khi chương trình đang diễn ra. Để trống: trang chi tiết dùng ảnh thẻ, trình chiếu bỏ qua chương trình này."
                    value={p.banner}
                    disabled={disabled}
                    onChange={(banner) => up({ banner })}
                  />
                </>
              )}
              {tab === "offer" && (
                <>
                  <LinesField
                    label="Điều kiện áp dụng"
                    help="Mỗi dòng một điều kiện, ví dụ “Áp dụng cho xe dưới 7 chỗ”, “Không cộng dồn với ưu đãi khác”."
                    value={p.conditions || []}
                    disabled={disabled}
                    onChange={(conditions) => up({ conditions })}
                  />
                  <div className="cms-field cms-span-2">
                    <span>Dịch vụ áp dụng</span>
                    <div className="cms-form-grid">
                      {services.map((s) => (
                        <Switch
                          key={s.key}
                          label={s.title}
                          disabled={disabled}
                          checked={chosen.includes(s.key)}
                          onChange={(on) => {
                            const next = on
                              ? [...chosen, s.key]
                              : chosen.filter((k) => k !== s.key);
                            up({ services: next.length ? next : undefined });
                          }}
                        />
                      ))}
                    </div>
                    <small>
                      Hiện thành link ở trang chương trình. Khách bấm “Đặt lịch nhận ưu đãi” thì các
                      dịch vụ này được chọn sẵn và ghi chú tên chương trình.
                    </small>
                  </div>
                </>
              )}
              {tab === "body" && (
                <RichText
                  label="Bài viết chi tiết"
                  help="Hiện dưới phần điều kiện, giống bài viết Tin tức. Chèn bảng giá, ảnh, video YouTube ngay trong bài."
                  initial={p.body}
                  disabled={disabled}
                  onChange={(body) => up({ body })}
                />
              )}
              {tab === "faq" && (
                <Repeater
                  label="Câu hỏi thường gặp"
                  items={p.faq}
                  disabled={disabled}
                  max={40}
                  addLabel="Thêm câu hỏi"
                  create={() => ({ question: "", answer: "" })}
                  title={(s: { question: string; answer: string }) => s.question}
                  onChange={(faq) => up({ faq })}
                  render={(s: { question: string; answer: string }, u) => (
                    <>
                      <Field label="Câu hỏi" wide>
                        <TextLine
                          maxLength={300}
                          value={s.question}
                          onChange={(e) => u({ question: e.target.value })}
                        />
                      </Field>
                      <Field label="Trả lời" wide>
                        <Textarea
                          maxLength={3000}
                          value={s.answer}
                          onChange={(e) => u({ answer: e.target.value })}
                        />
                      </Field>
                    </>
                  )}
                />
              )}
              {tab === "seo" && (
                <SeoFields
                  value={p}
                  set={up}
                  disabled={disabled}
                  path={"/khuyen-mai/" + (slug || "")}
                  defaultTitle={`${p.title || ""} – Khuyến mãi`}
                  defaultDescription={String(p.description || "")}
                  checks={checks}
                  keywordExample="khuyến mãi bảo dưỡng ô tô"
                  imageHelp="Để trống sẽ dùng ảnh banner (hoặc ảnh thẻ). Nên có chữ ưu đãi trên ảnh để chia sẻ Facebook/Zalo nổi bật. Hệ thống tự tạo bản 1200×630."
                  autoSchema="ưu đãi (thời gian áp dụng, dịch vụ áp dụng), đường dẫn trang, hỏi đáp"
                  checklistHelp="Chỉ là gợi ý, không chặn việc lưu. Chương trình đã kết thúc quá 180 ngày tự ẩn khỏi Google."
                />
              )}
            </div>
          </Card>
        );
      }}
    />
  );
}
