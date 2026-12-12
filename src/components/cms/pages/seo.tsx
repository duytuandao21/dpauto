"use client";
import { localPath } from "@/lib/public-paths";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  defaultAccessories,
  defaultArticles,
  defaultServices,
} from "@/lib/cms-defaults";
import { CmsIcon } from "../icon";
import { DocumentEditor } from "../editor";
import { ImageField } from "../fields";
import {
  Alert,
  Badge,
  ButtonLink,
  Card,
  Field,
  Input,
  Loading,
  PageHeader,
  Stat,
  Switch,
  Textarea,
} from "../ui";
import {
  statusLabel,
  statusOf,
  useDocuments,
  type DocSummary,
  type Payload,
} from "../data";
import {
  defaultSeoTitle,
  parseJsonLd,
  stripScriptTag,
  type SeoCheck,
} from "@/lib/service-seo";

const fixed: [string, string][] = [
  ["/", "Trang chủ"],
  ["/services", "Dịch vụ"],
  ["/phu-kien", "Phụ kiện"],
  ["/khuyen-mai", "Khuyến mãi"],
  ["/our-work", "Thành quả"],
  ["/news", "Tin tức"],
  ["/about", "Giới thiệu"],
  ["/contact", "Liên hệ"],
  ["/privacy", "Chính sách bảo mật"],
  ["/terms", "Điều khoản sử dụng"],
  ["/chinh-sach-dat-lich", "Chính sách đặt lịch"],
];
/** Domain shown in the Google preview: the public site's, as set at build time. */
const siteHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL || "").host;
  } catch {
    return "tramdichvutoantrung.com";
  }
})();
/** Rough quality check that mirrors common search snippet limits. */
function score(title?: string, description?: string) {
  const issues: string[] = [];
  if (!title) issues.push("Chưa có tiêu đề SEO");
  else if (title.length < 30 || title.length > 60)
    issues.push(`Tiêu đề ${title.length} ký tự (nên 30–60)`);
  if (!description) issues.push("Chưa có mô tả");
  else if (description.length < 70 || description.length > 160)
    issues.push(`Mô tả ${description.length} ký tự (nên 70–160)`);
  return issues;
}
export function Serp({
  path,
  title,
  description,
}: {
  path: string;
  title?: string;
  description?: string;
}) {
  return (
    <div className="cms-serp">
      <small>
        {siteHost}
        {path === "/" ? "" : path.replace(/\//g, " › ").replace(/^ › /, " › ")}
      </small>
      <strong>{title || "Tiêu đề trang"}</strong>
      <p>
        {(
          description ||
          "Mô tả ngắn của trang sẽ hiện ở đây trên kết quả tìm kiếm Google."
        ).slice(0, 160)}
      </p>
    </div>
  );
}

function SeoEditor({ path }: { path: string }) {
  return (
    <DocumentEditor
      kind="SEO"
      docKey={path}
      hideToggle={false}
      back={{ href: "/admin/seo", label: "SEO" }}
      title={() => `SEO ${localPath(path)}`}
      description="Tiêu đề và mô tả hiển thị trên Google, Facebook, Zalo khi chia sẻ link."
      defaults={null}
      previewPath={() => localPath(path)}
      side={({ payload }) => (
        <Card title="Xem trước trên Google">
          <Serp
            path={path}
            title={payload.title}
            description={payload.description}
          />
          <div className="cms-stack-sm" style={{ marginTop: 12 }}>
            {score(payload.title, payload.description).map((i) => (
              <Badge key={i} tone="warn">
                {i}
              </Badge>
            ))}
            {!score(payload.title, payload.description).length && (
              <Badge tone="success">Độ dài phù hợp</Badge>
            )}
          </div>
        </Card>
      )}
      render={({ payload, set, disabled }) => (
        <Card title="Thông tin SEO">
          <div className="cms-form-grid">
            <Field
              label={`Tiêu đề SEO (${(payload.title || "").length}/60)`}
              wide
            >
              <Input
                required
                maxLength={180}
                disabled={disabled}
                value={payload.title || ""}
                onChange={(e) => set({ title: e.target.value })}
              />
            </Field>
            <Field
              label={`Mô tả (${(payload.description || "").length}/160)`}
              wide
            >
              <Textarea
                maxLength={500}
                disabled={disabled}
                value={payload.description || ""}
                onChange={(e) => set({ description: e.target.value })}
              />
            </Field>
            <ImageField
              label="Ảnh khi chia sẻ (Facebook, Zalo)"
              help="Nên dùng ảnh ngang; hệ thống tự tạo bản 1200×630."
              value={payload.image}
              disabled={disabled}
              onChange={(image) => set({ image })}
            />
            <Field label="Lập chỉ mục" wide>
              <Switch
                label="Ẩn trang này khỏi Google (noindex)"
                checked={!!payload.noindex}
                disabled={disabled}
                onChange={(noindex) => set({ noindex })}
              />
            </Field>
          </div>
        </Card>
      )}
    />
  );
}

type SeoRow = {
  path: string;
  label: string;
  doc?: DocSummary;
  /** Services, products and articles keep their SEO in their own editor (tab "SEO"). */
  edit?: string;
  badge?: string;
  title?: string;
  issues: string[];
};
const editHref = (r: SeoRow) =>
  r.edit || `/admin/seo?path=${encodeURIComponent(r.path)}`;

export function SeoPage() {
  const path = useSearchParams().get("path");
  const docs = useDocuments("SEO"),
    services = useDocuments("SERVICE"),
    news = useDocuments("NEWS"),
    products = useDocuments("ACCESSORY"),
    [q, setQ] = useState("");
  const rows = useMemo(() => {
    const paths = new Map<string, string>(fixed);
    for (const s of defaultServices)
      paths.set(`/services/${s.key}`, `Dịch vụ: ${s.payload.title}`);
    for (const s of services.data)
      paths.set(`/services/${s.key}`, `Dịch vụ: ${s.title}`);
    for (const a of defaultArticles)
      paths.set(`/news/${a.key}`, `Tin: ${a.payload.title}`);
    for (const a of news.data) paths.set(`/news/${a.key}`, `Tin: ${a.title}`);
    const rows: SeoRow[] = [...paths].map(([p, label]) => {
      const doc = docs.data.find((d) => d.key === p);
      // Services keep their SEO in the service itself (tab "SEO").
      const key = p.startsWith("/services/") ? p.slice(10) : null;
      if (key) {
        const s = services.data.find((d) => d.key === key)?.summary;
        const name = label.replace(/^Dịch vụ: /, "");
        return {
          path: p,
          label,
          doc,
          edit: `/admin/dich-vu/${key}?tab=seo`,
          badge: "Trong dịch vụ",
          title: s?.seoTitle,
          issues: score(
            (s?.seoTitle || defaultSeoTitle(name)) + " | DPAuto",
            s?.seoDescription || s?.description,
          ),
        };
      }
      const article = p.startsWith("/news/") ? p.slice(6) : null;
      if (article) {
        const s = news.data.find((d) => d.key === article)?.summary;
        const name = label.replace(/^Tin: /, "");
        // Until the article has its own SEO, the old setting from this page still applies.
        const title = s?.seoTitle || doc?.title;
        return {
          path: p,
          label,
          doc,
          edit: `/admin/tin-tuc/${article}?tab=seo`,
          badge: "Trong bài viết",
          title,
          issues: score(
            (title || name) + " | DPAuto",
            s?.seoDescription || doc?.summary?.description || s?.description,
          ),
        };
      }
      return {
        path: p,
        label,
        doc,
        title: doc?.title,
        issues: doc ? score(doc.title, doc.summary?.description) : [],
      };
    });
    // Products keep their SEO in the product itself (tab "SEO"); deleted or withdrawn ones are left out.
    const names = new Map<string, string>(
      defaultAccessories.map((a) => [a.key, String(a.payload.name || "")]),
    );
    for (const a of products.data)
      if (a.deleted || a.withdrawn) names.delete(a.key);
      else names.set(a.key, a.title);
    for (const [key, name] of names) {
      const s = products.data.find((d) => d.key === key)?.summary;
      rows.push({
        path: "/phu-kien/" + key,
        label: `Phụ kiện: ${name}`,
        doc: docs.data.find((d) => d.key === "/phu-kien/" + key),
        edit: `/admin/phu-kien/${key}?tab=seo`,
        badge: "Trong sản phẩm",
        title: s?.seoTitle,
        issues: score(
          (s?.seoTitle || name) + " | DPAuto",
          s?.seoDescription || s?.description,
        ),
      });
    }
    return rows;
  }, [docs.data, services.data, news.data, products.data]);
  if (path) return <SeoEditor key={path} path={path} />;
  const shown = rows.filter(
    (r) => !q || `${r.path} ${r.label}`.toLowerCase().includes(q.toLowerCase()),
  );
  const custom = rows.filter((r) =>
    r.edit ? r.title : r.doc?.publishedRevisionId,
  ).length;
  return (
    <>
      <PageHeader
        title="SEO"
        description="Tiêu đề, mô tả và ảnh chia sẻ của từng trang. Trang chưa thiết lập dùng tiêu đề mặc định của website."
      />
      <div className="cms-stats" data-count="4">
        <Stat icon="globe" value={rows.length} label="Trang công khai" />
        <Stat icon="check" value={custom} label="Đã tùy chỉnh SEO" />
        <Stat
          icon="alert"
          value={rows.filter((r) => r.issues.length).length}
          label="Cần cải thiện"
        />
        <Stat
          icon="clock"
          value={docs.data.filter((d) => d.hasDraft).length}
          label="Chưa áp dụng"
        />
      </div>
      {docs.error && <Alert tone="danger">{docs.error}</Alert>}
      <Card pad={false}>
        <div className="cms-toolbar">
          <div className="cms-input-icon">
            <CmsIcon name="search" />
            <Input
              type="search"
              placeholder="Tìm trang…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Tìm trang"
            />
          </div>
        </div>
        {docs.loading ? (
          <div className="cms-card-body">
            <Loading />
          </div>
        ) : (
          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Trang</th>
                  <th>Tiêu đề SEO</th>
                  <th>Kiểm tra</th>
                  <th>Trạng thái</th>
                  <th className="cms-cell-actions">
                    <span className="cms-sr-only">Thao tác</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => {
                  const st = statusOf(r.doc, false);
                  return (
                    <tr key={r.path}>
                      <td>
                        <Link className="cms-cell-title" href={editHref(r)}>
                          <span>
                            <strong>{r.label}</strong>
                            <small>{localPath(r.path)}</small>
                          </span>
                        </Link>
                      </td>
                      <td>
                        {r.title || (
                          <span className="cms-help">
                            {r.edit ? "Tự động" : "Mặc định"}
                          </span>
                        )}
                      </td>
                      <td>
                        {!r.doc && !r.edit ? (
                          <span className="cms-help">—</span>
                        ) : r.issues.length ? (
                          <Badge tone="warn">{r.issues[0]}</Badge>
                        ) : (
                          <Badge tone="success">Tốt</Badge>
                        )}
                      </td>
                      <td>
                        {r.badge ? (
                          <Badge tone="info">{r.badge}</Badge>
                        ) : (
                          <Badge tone={r.doc ? statusLabel[st].tone : "neutral"}>
                            {r.doc ? statusLabel[st].text : "Mặc định"}
                          </Badge>
                        )}
                      </td>
                      <td className="cms-cell-actions">
                        <ButtonLink
                          size="sm"
                          variant="ghost"
                          icon="pencil"
                          href={editHref(r)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

/** SEO tab of a landing page (service, accessory category): preview, overrides, JSON-LD and checklist. */
export function SeoFields({
  value,
  set,
  disabled,
  path,
  defaultTitle,
  defaultDescription,
  checks,
  keywordExample,
  imageHelp,
  autoSchema,
  checklistHelp,
}: {
  value: Payload;
  set: (patch: Payload) => void;
  disabled?: boolean;
  path: string;
  /** Used when "Tiêu đề SEO" is empty; the site adds "| DPAuto". */
  defaultTitle: string;
  defaultDescription: string;
  checks: SeoCheck[];
  keywordExample: string;
  imageHelp: string;
  /** What the page already generates, named in the JSON-LD help. */
  autoSchema: string;
  checklistHelp: string;
}) {
  const title = (value.seoTitle || defaultTitle) + " | DPAuto",
    description = String(value.seoDescription || defaultDescription || "");
  return (
    <>
      <div className="cms-span-2">
        <Serp path={path} title={title} description={description} />
      </div>
      <Field
        label={`Tiêu đề SEO (${title.length}/60)`}
        help={`Để trống sẽ tự dùng “${defaultTitle}”. Website tự thêm “| DPAuto” ở cuối.`}
        wide
      >
        <Input
          maxLength={180}
          disabled={disabled}
          placeholder={defaultTitle}
          value={value.seoTitle || ""}
          onChange={(e) => set({ seoTitle: e.target.value || undefined })}
        />
      </Field>
      <Field
        label={`Mô tả SEO (${description.length}/160)`}
        help="Đoạn chữ dưới tiêu đề trên Google. Để trống sẽ dùng mô tả ngắn."
        wide
      >
        <Textarea
          maxLength={500}
          disabled={disabled}
          placeholder={defaultDescription}
          value={value.seoDescription || ""}
          onChange={(e) => set({ seoDescription: e.target.value || undefined })}
        />
      </Field>
      <Field
        label="Từ khoá chính"
        help={`Cụm từ khách hay gõ trên Google, ví dụ “${keywordExample}”. Chỉ dùng để chấm bảng kiểm, không gửi lên Google.`}
        wide
      >
        <Input
          maxLength={120}
          disabled={disabled}
          value={value.seoKeyword || ""}
          onChange={(e) => set({ seoKeyword: e.target.value || undefined })}
        />
      </Field>
      <ImageField
        label="Ảnh khi chia sẻ (Facebook, Zalo)"
        help={imageHelp}
        value={value.seoImage}
        disabled={disabled}
        onChange={(seoImage) => set({ seoImage })}
      />
      <Field label="Lập chỉ mục" wide>
        <Switch
          label="Ẩn trang này khỏi Google (noindex)"
          checked={!!value.noindex}
          disabled={disabled}
          onChange={(noindex) => set({ noindex: noindex || undefined })}
        />
      </Field>
      <Field
        label="Schema JSON-LD bổ sung (nâng cao)"
        help={
          <>
            Được thêm vào cùng dữ liệu tự sinh ({autoSchema}), không thay thế. Chỉ khai báo đúng nội dung đang hiện trên trang, ví dụ VideoObject cho video trong bài. Dán cả thẻ &lt;script&gt; cũng được, hệ thống tự bỏ thẻ. Sau khi lưu, kiểm tra bằng{" "}
            <a
              className="cms-link"
              href="https://search.google.com/test/rich-results"
              target="_blank"
              rel="noopener noreferrer"
            >
              Rich Results Test
            </a>
            .
          </>
        }
        error={parseJsonLd(String(value.seoSchema || "")).error}
        wide
      >
        <Textarea
          rows={8}
          maxLength={20000}
          spellCheck={false}
          disabled={disabled}
          placeholder={'{ "@type": "VideoObject", "name": "…" }'}
          style={{ fontFamily: "ui-monospace, monospace", fontSize: 13 }}
          value={value.seoSchema || ""}
          onChange={(e) => set({ seoSchema: e.target.value || undefined })}
          onBlur={(e) =>
            set({ seoSchema: stripScriptTag(e.target.value) || undefined })
          }
        />
      </Field>
      <Field label="Bảng kiểm SEO" help={checklistHelp} wide>
        <ul className="cms-seo-checks">
          {checks.map((c) => (
            <li key={c.text}>
              <Badge tone={c.ok ? "success" : "warn"}>{c.ok ? "Đạt" : "Chưa"}</Badge>{" "}
              {c.text}
            </li>
          ))}
        </ul>
      </Field>
    </>
  );
}
