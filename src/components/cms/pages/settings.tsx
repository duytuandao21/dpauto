"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { defaultNavigation, defaultSettings } from "@/lib/cms-defaults";
import { DocumentEditor } from "../editor";
import { ImageField, Repeater } from "../fields";
import { Alert, Card, Field, Input, Switch, Tabs, Textarea } from "../ui";
import type { Payload } from "../data";
import { ZaloChatField, ZaloTemplateCard } from "./zalo-template-card";
import {
  advisorForSlot,
  DEFAULT_ROTATION_HOURS,
  nextSlotAt,
  rotationSlot,
  type AdvisorPhone,
} from "@/lib/phone-rotation";

type Tab = "store" | "phones" | "zalo" | "hours" | "social" | "menu";
type Link = { label: string; href: string };

/** Advisor numbers the whole website takes turns showing (calls and Zalo). */
function PhoneRotationCard({
  payload,
  set,
  disabled,
}: {
  payload: Payload;
  set: (patch: Payload) => void;
  disabled?: boolean;
}) {
  const hours = payload.phoneRotationHours || DEFAULT_ROTATION_HOURS,
    list = (payload.advisorPhones || []) as AdvisorPhone[],
    slot = rotationSlot(Date.now(), hours),
    now = advisorForSlot(list, slot),
    until = new Date(nextSlotAt(slot, hours)).toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
    });
  return (
    <Card
      title="Số điện thoại cố vấn"
      description="Toàn website (nút gọi, Zalo, header, footer, trang Liên hệ) lần lượt hiện số của từng cố vấn. Mọi khách thấy cùng một số trong mỗi khung giờ; khung giờ tính từ 0h theo giờ Việt Nam."
    >
      <div className="cms-form-grid">
        <Field label="Chế độ" wide>
          <Switch
            label="Luân phiên số điện thoại cố vấn"
            checked={!!payload.phoneRotation}
            disabled={disabled}
            onChange={(on) => set({ phoneRotation: on || undefined })}
          />
        </Field>
        <Field
          label="Đổi số sau mỗi (giờ)"
          help="Ví dụ 6: đổi lúc 0h, 6h, 12h, 18h. Từ 1 đến 168 giờ."
        >
          <Input
            type="number"
            min={1}
            max={168}
            disabled={disabled}
            value={payload.phoneRotationHours ?? ""}
            placeholder={String(DEFAULT_ROTATION_HOURS)}
            onChange={(e) =>
              set({
                phoneRotationHours: e.target.value
                  ? Math.min(168, Math.max(1, Math.round(+e.target.value)))
                  : undefined,
              })
            }
          />
        </Field>
        <Field label="Đang hiện trên website">
          <Input
            readOnly
            disabled
            value={
              payload.phoneRotation && now
                ? `${now.name ? now.name + " · " : ""}${now.phone} (đến ${until})`
                : `${payload.phone || ""} (số cửa hàng)`
            }
          />
        </Field>
        <Repeater
          label="Danh sách cố vấn"
          help="Thứ tự ở đây là thứ tự luân phiên. Tắt một cố vấn (nghỉ phép) thì bỏ qua số đó. Không có số nào đang bật thì website dùng số điện thoại cửa hàng."
          items={list}
          disabled={disabled}
          max={20}
          addLabel="Thêm cố vấn"
          create={(): AdvisorPhone => ({ name: "", phone: "", active: true })}
          title={(a: AdvisorPhone) =>
            `${a.name || a.phone || "Cố vấn"}${a.active === false ? " · Đang tắt" : ""}`
          }
          onChange={(advisorPhones) => set({ advisorPhones })}
          render={(a: AdvisorPhone, up) => (
            <>
              <Field label="Tên cố vấn" help="Chỉ hiện trong trang quản trị.">
                <Input
                  maxLength={80}
                  value={a.name || ""}
                  onChange={(e) => up({ name: e.target.value || undefined })}
                />
              </Field>
              <Field label="Số điện thoại">
                <Input
                  type="tel"
                  required
                  maxLength={40}
                  value={a.phone}
                  onChange={(e) => up({ phone: e.target.value })}
                />
              </Field>
              <Field
                label="Số Zalo"
                help="Để trống nếu Zalo dùng chính số điện thoại."
              >
                <Input
                  type="tel"
                  maxLength={40}
                  value={a.zalo || ""}
                  onChange={(e) => up({ zalo: e.target.value || undefined })}
                />
              </Field>
              <ZaloChatField
                value={a.zaloChatId}
                onChange={(zaloChatId) => up({ zaloChatId })}
              />
              <Field label="Trạng thái">
                <Switch
                  label="Đang nhận khách"
                  checked={a.active !== false}
                  onChange={(on) => up({ active: on })}
                />
              </Field>
            </>
          )}
        />
      </div>
    </Card>
  );
}

export function SettingsPage() {
  const params = useSearchParams(),
    router = useRouter(),
    tab = (
      ["store", "phones", "zalo", "hours", "social", "menu"].includes(params.get("tab") || "")
        ? params.get("tab")
        : "store"
    ) as Tab;
  const tabs = (
    <Tabs<Tab>
      label="Cài đặt website"
      value={tab}
      onChange={(t) =>
        router.replace(`/admin/cai-dat?tab=${t}`, { scroll: false })
      }
      items={[
        { value: "store", label: "Thông tin cửa hàng", icon: "settings" },
        { value: "phones", label: "Số cố vấn", icon: "phone" },
        { value: "zalo", label: "Thông báo Zalo", icon: "send" },
        { value: "hours", label: "Giờ mở cửa", icon: "clock" },
        { value: "social", label: "Mạng xã hội", icon: "globe" },
        { value: "menu", label: "Menu", icon: "menuList" },
      ]}
    />
  );
  if (tab === "menu")
    return (
      <DocumentEditor
        key="menu"
        kind="NAVIGATION"
        docKey="main"
        hideToggle={false}
        title={() => "Cài đặt website"}
        description="Menu điều hướng ở đầu trang (header) và các cột liên kết cuối trang (footer)."
        defaults={defaultNavigation}
        previewPath={() => "/"}
        tabs={tabs}
        render={({ payload, set, disabled }) => (
          <>
            <Card
              title="Menu đầu trang"
              description="Hiển thị trên thanh điều hướng và menu điện thoại. Mục “Dịch vụ” (/dich-vu) và “Phụ kiện” (/phu-kien) có danh sách xổ xuống."
            >
              <div className="cms-form-grid">
                <LinksRepeater
                  label="Liên kết"
                  items={payload.header}
                  disabled={disabled}
                  onChange={(header) => set({ header })}
                  max={12}
                />
              </div>
            </Card>
            <Card title="Liên kết cuối trang">
              <div className="cms-form-grid">
                <Repeater
                  label="Cột liên kết"
                  items={payload.footer}
                  disabled={disabled}
                  max={6}
                  addLabel="Thêm cột"
                  create={() => ({ title: "", links: [] })}
                  title={(c: { title: string; links: Link[] }) => c.title}
                  onChange={(footer) => set({ footer })}
                  render={(c: { title: string; links: Link[] }, up) => (
                    <>
                      <Field label="Tên cột" wide>
                        <Input
                          maxLength={80}
                          value={c.title}
                          onChange={(e) => up({ title: e.target.value })}
                        />
                      </Field>
                      <LinksRepeater
                        label="Liên kết trong cột"
                        items={c.links}
                        onChange={(links) => up({ links })}
                        max={12}
                      />
                    </>
                  )}
                />
              </div>
            </Card>
          </>
        )}
      />
    );
  return (
    <DocumentEditor
      key="settings"
      kind="SETTINGS"
      docKey="site"
      hideToggle={false}
      title={() => "Cài đặt website"}
      description="Thông tin hiển thị ở header, footer, trang Liên hệ, khối Vị trí và nút gọi điện trên toàn website."
      defaults={defaultSettings}
      previewPath={() => "/lien-he"}
      tabs={tabs}
      render={({ payload, set, disabled, doc }) => (
        <>
          {!doc?.publishedRevisionId && (
            <Alert tone="warn">
              Website đang dùng thông tin mẫu ở một số nơi (footer, trang liên
              hệ). Kiểm tra các trường bên dưới, đặc biệt là{" "}
              <strong>email</strong> và <strong>mạng xã hội</strong>, rồi bấm{" "}
              <strong>Lưu</strong> để áp dụng cho toàn website.
            </Alert>
          )}
          {tab === "store" && (
            <>
              <Card
                title="Thông tin cửa hàng"
                description="Tên, liên hệ và địa chỉ của gara."
              >
                <div className="cms-form-grid">
                  <Field label="Tên cửa hàng" wide>
                    <Input
                      required
                      maxLength={120}
                      disabled={disabled}
                      value={payload.name || ""}
                      onChange={(e) => set({ name: e.target.value })}
                    />
                  </Field>
                  <Field label="Khẩu hiệu" wide>
                    <Input
                      maxLength={200}
                      disabled={disabled}
                      value={payload.tagline || ""}
                      onChange={(e) => set({ tagline: e.target.value })}
                    />
                  </Field>
                  <Field
                    label="Số điện thoại"
                    help="Số chính của cửa hàng: dùng cho Google và khi tắt luân phiên số cố vấn (tab Số cố vấn)."
                  >
                    <Input
                      type="tel"
                      maxLength={40}
                      disabled={disabled}
                      value={payload.phone || ""}
                      onChange={(e) => set({ phone: e.target.value })}
                    />
                  </Field>
                  <Field label="Email">
                    <Input
                      type="email"
                      maxLength={160}
                      disabled={disabled}
                      value={payload.email || ""}
                      onChange={(e) => set({ email: e.target.value })}
                    />
                  </Field>
                  <Field label="Địa chỉ (số nhà, đường)">
                    <Input
                      maxLength={300}
                      disabled={disabled}
                      value={payload.address || ""}
                      onChange={(e) => set({ address: e.target.value })}
                    />
                  </Field>
                  <Field label="Phường / Quận / Thành phố">
                    <Input
                      maxLength={200}
                      disabled={disabled}
                      value={payload.city || ""}
                      onChange={(e) => set({ city: e.target.value })}
                    />
                  </Field>
                  <Field
                    label="Link chỉ đường Google Maps"
                    help="Link “Chia sẻ” của Google Maps, ví dụ https://maps.app.goo.gl/…"
                    wide
                  >
                    <Input
                      maxLength={600}
                      disabled={disabled}
                      value={payload.directions || ""}
                      onChange={(e) => set({ directions: e.target.value })}
                    />
                  </Field>
                  <Field
                    label="Link nhúng bản đồ"
                    help="Google Maps → Chia sẻ → Nhúng bản đồ → sao chép phần src=”https://www.google.com/maps/embed?…”. Để trống sẽ dùng bản đồ hiện tại."
                    wide
                  >
                    <Input
                      maxLength={2000}
                      disabled={disabled}
                      value={payload.mapEmbed || ""}
                      onChange={(e) => set({ mapEmbed: e.target.value })}
                    />
                  </Field>
                  <ImageField
                    label="Logo"
                    value={payload.logo}
                    disabled={disabled}
                    onChange={(logo) => set({ logo })}
                  />
                  <ImageField
                    label="Biểu tượng trang (favicon)"
                    help="Icon nhỏ trên tab trình duyệt. Nên dùng ảnh vuông, PNG nền trong suốt, từ 192×192px. Để trống sẽ dùng logo."
                    value={payload.favicon}
                    disabled={disabled}
                    onChange={(favicon) => set({ favicon })}
                  />
                  <Field
                    label="Dòng chữ cuối trang"
                    help="Không bắt buộc, hiển thị ở footer."
                    wide
                  >
                    <Textarea
                      maxLength={500}
                      disabled={disabled}
                      value={payload.footerText || ""}
                      onChange={(e) => set({ footerText: e.target.value })}
                    />
                  </Field>
                </div>
              </Card>
            </>
          )}
          {tab === "phones" && (
            <PhoneRotationCard payload={payload} set={set} disabled={disabled} />
          )}
          {tab === "zalo" && (
            <ZaloTemplateCard payload={payload} set={set} disabled={disabled} />
          )}
          {tab === "hours" && (
            <Card
              title="Giờ mở cửa"
              description="Hiển thị ở footer, trang chủ (khối vị trí) và trang liên hệ."
            >
              <div className="cms-form-grid">
                <Repeater
                  label="Khung giờ"
                  items={payload.hours}
                  disabled={disabled}
                  max={14}
                  addLabel="Thêm dòng"
                  create={() => ({ label: "", value: "" })}
                  title={(h: { label: string; value: string }) =>
                    `${h.label}${h.value ? `: ${h.value}` : ""}`
                  }
                  onChange={(hours) => set({ hours })}
                  render={(h: { label: string; value: string }, up) => (
                    <>
                      <Field label="Ngày" help="Ví dụ: Thứ Hai – Thứ Sáu">
                        <Input
                          maxLength={80}
                          value={h.label}
                          onChange={(e) => up({ label: e.target.value })}
                        />
                      </Field>
                      <Field
                        label="Giờ"
                        help="Ví dụ: 08:00 – 18:00, hoặc “Nghỉ”"
                      >
                        <Input
                          maxLength={120}
                          value={h.value}
                          onChange={(e) => up({ value: e.target.value })}
                        />
                      </Field>
                    </>
                  )}
                />
              </div>
            </Card>
          )}
          {tab === "social" && (
            <Card
              title="Mạng xã hội"
              description="Để trống mục nào thì biểu tượng đó không hiển thị."
            >
              <div className="cms-form-grid">
                {(
                  [
                    ["facebook", "Facebook"],
                    ["zalo", "Zalo"],
                    ["youtube", "YouTube"],
                    ["tiktok", "TikTok"],
                    ["instagram", "Instagram"],
                  ] as const
                ).map(([k, label]) => (
                  <Field key={k} label={label}>
                    <Input
                      maxLength={600}
                      disabled={disabled}
                      placeholder="https://"
                      value={payload.socials?.[k] || ""}
                      onChange={(e) =>
                        set({
                          socials: {
                            ...payload.socials,
                            [k]: e.target.value || undefined,
                          },
                        })
                      }
                    />
                  </Field>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    />
  );
}

function LinksRepeater({
  label,
  items,
  onChange,
  disabled,
  max,
}: {
  label: string;
  items: Link[] | undefined;
  onChange: (v: Link[]) => void;
  disabled?: boolean;
  max: number;
}) {
  return (
    <Repeater
      label={label}
      items={items}
      disabled={disabled}
      max={max}
      addLabel="Thêm liên kết"
      create={() => ({ label: "", href: "" })}
      title={(l: Link) => `${l.label}${l.href ? ` → ${l.href}` : ""}`}
      onChange={onChange}
      render={(l: Link, up) => (
        <>
          <Field label="Chữ hiển thị">
            <Input
              maxLength={80}
              value={l.label}
              onChange={(e) => up({ label: e.target.value })}
            />
          </Field>
          <Field
            label="Đường dẫn"
            help="Ví dụ /services, /#pricing hoặc https://…"
          >
            <Input
              maxLength={600}
              value={l.href}
              onChange={(e) => up({ href: e.target.value })}
            />
          </Field>
        </>
      )}
    />
  );
}
