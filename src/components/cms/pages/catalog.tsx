"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { defaultCatalog, defaultVehicles } from "@/lib/cms-defaults";
import { catalogId } from "@/lib/accessories";
import { defaultSeoTitle, seoChecks } from "@/lib/service-seo";
import { DocumentEditor } from "../editor";
import { ImageField, Repeater } from "../fields";
import { RichText } from "../rich-text";
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  Field,
  Input,
  Tabs,
  Textarea,
  TextLine,
} from "../ui";
import { findDocument, slugify, type ImageValue, type Payload } from "../data";
import { SeoFields } from "./seo";

type Entry = { id: string; name: string };
type Brand = Entry & { logo?: ImageValue | null };
/** Category with its landing page (/phu-kien/<slug>): banner, intro, article, FAQ, SEO. */
type Category = Entry & { image?: ImageValue | null } & Payload;
export type Catalog = { brands: Brand[]; categories: Category[] };

// Ids never change after creation, so renaming keeps every product linked.
const newId = () => Math.random().toString(36).slice(2, 10);

/** Saved catalogue (or the built-in one); null while loading. */
export function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  useEffect(() => {
    findDocument("CATALOG", "accessories")
      .then((d) =>
        setCatalog((d?.revisions[0]?.payload as Catalog) || defaultCatalog),
      )
      .catch(() => setCatalog(defaultCatalog));
  }, []);
  return catalog;
}

export function CatalogEditor() {
  return (
    <DocumentEditor
      kind="CATALOG"
      docKey="accessories"
      title={() => "Thương hiệu & danh mục"}
      description="Danh sách để chọn khi thêm phụ kiện và làm bộ lọc ở trang Phụ kiện."
      defaults={defaultCatalog}
      hideToggle={false}
      previewPath={() => "/phu-kien"}
      render={({ payload, set, disabled }) => (
        <>
          <Card title="Thương hiệu">
            <Repeater
              label="Thương hiệu"
              help="Logo hiện ở bộ lọc trang Phụ kiện; nên dùng ảnh PNG nền trong suốt. Xóa một thương hiệu thì các sản phẩm của nó sẽ không còn thương hiệu."
              items={payload.brands}
              disabled={disabled}
              max={60}
              addLabel="Thêm thương hiệu"
              create={(): Brand => ({ id: newId(), name: "", logo: null })}
              title={(b: Brand) => b.name}
              onChange={(brands) => set({ brands })}
              render={(b: Brand, up) => (
                <>
                  <Field label="Tên thương hiệu" wide>
                    <Input
                      required
                      maxLength={80}
                      value={b.name}
                      onChange={(e) => up({ name: e.target.value })}
                    />
                  </Field>
                  <ImageField
                    label="Logo"
                    value={b.logo}
                    onChange={(logo) => up({ logo })}
                  />
                </>
              )}
            />
          </Card>
          <Card title="Danh mục sản phẩm">
            <Repeater
              label="Danh mục"
              help="Thứ tự ở đây là thứ tự bộ lọc trên website. Xóa một danh mục thì các sản phẩm thuộc danh mục đó sẽ không còn danh mục."
              items={payload.categories}
              disabled={disabled}
              max={60}
              addLabel="Thêm danh mục"
              create={(): Category => ({ id: newId(), name: "", image: null })}
              title={(c: Category) =>
                c.image ? c.name : `${c.name} · Chưa có ảnh`
              }
              onChange={(categories) => set({ categories })}
              render={(c: Category, up) => (
                <>
                  <Field label="Tên danh mục" wide>
                    <Input
                      required
                      maxLength={80}
                      value={c.name}
                      onChange={(e) => up({ name: e.target.value })}
                    />
                  </Field>
                  <ImageField
                    label="Ảnh minh họa"
                    help="Hiện ở dải lối tắt dưới ảnh đầu trang chủ. Dùng ảnh PNG nền trong, vuông (160×160 trở lên), hình nằm giữa chừa lề khoảng 20%, màu đỏ thương hiệu. Chưa có ảnh thì dùng ảnh mặc định."
                    value={c.image}
                    onChange={(image) => up({ image })}
                  />
                  <Field
                    label="Trang danh mục"
                    help={`Banner, bài giới thiệu, câu hỏi và SEO của trang /phu-kien/${c.slug || catalogId(c.name)}. Danh mục mới cần lưu trước rồi mới soạn trang.`}
                    wide
                  >
                    <div>
                      <ButtonLink href={"/admin/thuong-hieu-danh-muc/" + c.id} size="sm">
                        Soạn trang danh mục
                      </ButtonLink>
                    </div>
                  </Field>
                </>
              )}
            />
          </Card>
        </>
      )}
    />
  );
}

/** One category's landing page, saved inside the catalogue document (published with it). */
export function CategoryPageEditor({ id }: { id: string }) {
  const [tab, setTab] = useState<"info" | "body" | "faq" | "seo">(
    // Admin › SEO links straight to the SEO tab.
    useSearchParams().get("tab") === "seo" ? "seo" : "info",
  );
  return (
    <DocumentEditor
      kind="CATALOG"
      docKey="accessories"
      back={{ href: "/admin/thuong-hieu-danh-muc", label: "Thương hiệu & danh mục" }}
      title={(p) =>
        "Trang danh mục: " +
        ((p.categories as Category[] | undefined)?.find((c) => c.id === id)?.name || "")
      }
      description="Lưu và xuất bản cùng danh sách thương hiệu & danh mục."
      defaults={defaultCatalog}
      previewPath={(_, p) => {
        const c = (p.categories as Category[]).find((x) => x.id === id);
        return "/phu-kien/" + (c?.slug || catalogId(c?.name || ""));
      }}
      render={({ payload, set, disabled }) => {
        const list = (payload.categories || []) as Category[],
          c = list.find((x) => x.id === id);
        if (!c)
          return (
            <Alert tone="warn">
              Không tìm thấy danh mục này. Danh mục mới cần được lưu ở trang Thương hiệu & danh mục trước.
            </Alert>
          );
        const up = (patch: Payload) =>
          set({ categories: list.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
        const slug = c.slug || catalogId(c.name);
        const checks = seoChecks({
          keyword: c.seoKeyword,
          title: (c.seoTitle || defaultSeoTitle(c.name)),
          description: String(c.seoDescription || c.intro || ""),
          slug,
          body: c.body,
          faqCount: (c.faq || []).length,
          hasBanner: !!c.banner,
        });
        return (
          <Card pad>
            <Tabs
              label="Phần nội dung trang danh mục"
              value={tab}
              onChange={setTab}
              items={[
                { value: "info", label: "Thông tin" },
                { value: "body", label: "Bài viết" },
                { value: "faq", label: `FAQ (${c.faq?.length || 0})` },
                {
                  value: "seo",
                  label: `SEO (${checks.filter((x) => x.ok).length}/${checks.length})`,
                },
              ]}
            />
            <div className="cms-form-grid">
              {tab === "info" && (
                <>
                  <Field
                    label="Tên danh mục"
                    help="Hiện ở menu, bộ lọc và thẻ sản phẩm. Đổi tên ở trang Thương hiệu & danh mục."
                    wide
                  >
                    <Input value={c.name} disabled readOnly />
                  </Field>
                  <Field
                    label="Tiêu đề trang"
                    help="Tiêu đề lớn (H1) căn giữa đầu trang, có thể dài hơn tên và chứa từ khoá, ví dụ “Màn Hình Android Ô Tô Chính Hãng – Bảng Giá Và Ưu Đãi Lắp Tận Nơi”. Để trống sẽ dùng tên danh mục."
                    wide
                  >
                    <TextLine
                      maxLength={200}
                      disabled={disabled}
                      placeholder={c.name}
                      value={c.heading || ""}
                      onChange={(e) => up({ heading: e.target.value || undefined })}
                    />
                  </Field>
                  <Field
                    label="Đường dẫn trên website"
                    help={
                      c.slug
                        ? `Trang: /phu-kien/${c.slug}. Đổi đường dẫn sẽ làm link cũ đã chia sẻ không còn mở được.`
                        : `Đang tự tạo từ tên: /phu-kien/${slug}. Bấm “Cố định” để đổi tên sau này không làm đổi link.`
                    }
                    wide
                  >
                    <div style={{ display: "flex", gap: 8 }}>
                      <Input
                        maxLength={120}
                        disabled={disabled}
                        value={c.slug || ""}
                        placeholder={slug}
                        onChange={(e) => up({ slug: slugify(e.target.value, true) || undefined })}
                        onBlur={() => c.slug && up({ slug: c.slug.replace(/-+$/, "") || undefined })}
                      />
                      {!c.slug && (
                        <Button type="button" disabled={disabled} onClick={() => up({ slug })}>
                          Cố định
                        </Button>
                      )}
                    </div>
                  </Field>
                  <Field
                    label="Mô tả ngắn"
                    help="Đoạn giới thiệu căn đều dưới tiêu đề trang, phía trên bộ lọc. Nên có từ khoá chính."
                    wide
                  >
                    <Textarea
                      maxLength={1000}
                      disabled={disabled}
                      value={c.intro || ""}
                      onChange={(e) => up({ intro: e.target.value || undefined })}
                    />
                  </Field>
                  <ImageField
                    label="Ảnh banner"
                    help="Ảnh ngang đầu trang, nên tỉ lệ 12:5 (ví dụ 1920×800). Để trống thì trang không có banner."
                    value={c.banner}
                    disabled={disabled}
                    onChange={(banner) => up({ banner })}
                  />
                </>
              )}
              {tab === "body" && (
                <RichText
                  label="Bài giới thiệu danh mục"
                  help="Hiện dưới danh sách sản phẩm, giống bài viết Tin tức. Chèn bảng, ảnh và video YouTube ngay trong bài. Trang chỉ được đưa lên Google khi đã có bài viết."
                  initial={c.body}
                  disabled={disabled}
                  onChange={(body) => up({ body })}
                />
              )}
              {tab === "faq" && (
                <Repeater
                  label="Câu hỏi thường gặp"
                  items={c.faq}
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
                  value={c}
                  set={up}
                  disabled={disabled}
                  path={"/phu-kien/" + slug}
                  defaultTitle={defaultSeoTitle(c.name)}
                  defaultDescription={String(c.intro || "")}
                  checks={checks}
                  keywordExample="camera hành trình ô tô"
                  imageHelp="Để trống sẽ dùng ảnh banner. Hệ thống tự tạo bản 1200×630."
                  autoSchema="cửa hàng, trang danh mục, danh sách sản phẩm, đường dẫn trang, hỏi đáp"
                  checklistHelp={
                    c.body
                      ? "Chỉ là gợi ý, không chặn việc lưu."
                      : "Chưa có bài viết: trang đang ẩn khỏi Google cho đến khi có bài."
                  }
                />
              )}
            </div>
          </Card>
        );
      }}
    />
  );
}

type Make = { name: string; models: string[] };

/** Models typed one per line; the text is kept as typed so Enter works mid-edit. */
function ModelsField({
  value,
  disabled,
  onChange,
}: {
  value: string[];
  disabled: boolean;
  onChange: (models: string[]) => void;
}) {
  const [text, setText] = useState(value.join("\n"));
  return (
    <Field
      label="Dòng xe"
      help="Mỗi dòng một tên, theo thứ tự hiển thị trong form đặt lịch."
      wide
    >
      <Textarea
        rows={6}
        disabled={disabled}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(
            e.target.value
              .split(/\r?\n/)
              .map((m) => m.trim().slice(0, 60))
              .filter(Boolean),
          );
        }}
      />
    </Field>
  );
}

/** Car makes and their models offered in the website booking form. */
export function VehiclesEditor() {
  return (
    <DocumentEditor
      kind="CATALOG"
      docKey="vehicles"
      title={() => "Hãng & dòng xe"}
      description="Danh sách để khách chọn hãng xe và dòng xe trong form đặt lịch."
      defaults={defaultVehicles}
      hideToggle={false}
      render={({ payload, set, disabled }) => (
        <Card title="Hãng xe">
          <Repeater
            label="Hãng xe"
            help="Thứ tự ở đây là thứ tự trong ô chọn hãng xe."
            items={payload.brands}
            disabled={disabled}
            max={200}
            addLabel="Thêm hãng xe"
            create={(): Make => ({ name: "", models: [] })}
            title={(b: Make) =>
              b.name ? `${b.name} (${b.models?.length || 0} dòng)` : ""
            }
            onChange={(brands) => set({ brands })}
            render={(b: Make, up) => (
              <>
                <Field label="Tên hãng" wide>
                  <Input
                    required
                    maxLength={60}
                    value={b.name}
                    onChange={(e) => up({ name: e.target.value })}
                  />
                </Field>
                <ModelsField
                  value={b.models || []}
                  disabled={disabled}
                  onChange={(models) => up({ models })}
                />
              </>
            )}
          />
        </Card>
      )}
    />
  );
}
