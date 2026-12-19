"use client";
import { Fragment, useRef, useState, type ReactNode } from "react";
import { command } from "@/lib/api/client";
import {
  DEFAULT_ZALO_TEMPLATE,
  previewZaloTemplate,
  ZALO_VARS,
} from "@/lib/zalo-template";
import { Button, Card, errorText, Field, Input, Select, useToast } from "../ui";
import type { Payload } from "../data";

// The only colours Zalo Bot Markdown supports, with Zalo's own hex for the preview.
const COLORS = [
  ["red", "Đỏ", "#db342e"],
  ["orange", "Cam", "#f27806"],
  ["yellow", "Vàng", "#f7b503"],
  ["green", "Xanh lá", "#15a85f"],
] as const;
const colorOf = Object.fromEntries(COLORS.map(([k, , c]) => [k, c]));

// Inline Zalo Markdown: ***x***, **x**, __x__, *x*, _x_, ~~x~~, `x`, {red}x{/red}, {big}, {underline}.
const INLINE =
  /\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|__(.+?)__|\*(.+?)\*|_(.+?)_|~~(.+?)~~|`(.+?)`|\{(red|orange|yellow|green|big|underline)\}(.*?)\{\/\8\}/;
function inline(text: string): ReactNode[] {
  const m = INLINE.exec(text);
  if (!m) return text ? [text] : [];
  const before = text.slice(0, m.index),
    after = text.slice(m.index + m[0].length);
  let el: ReactNode;
  if (m[1] !== undefined) el = <strong><em>{inline(m[1])}</em></strong>;
  else if (m[2] !== undefined || m[3] !== undefined) el = <strong>{inline(m[2] ?? m[3])}</strong>;
  else if (m[4] !== undefined || m[5] !== undefined) el = <em>{inline(m[4] ?? m[5])}</em>;
  else if (m[6] !== undefined) el = <s>{inline(m[6])}</s>;
  else if (m[7] !== undefined) el = <code>{m[7]}</code>;
  else if (m[8] === "big") el = <span style={{ fontSize: "1.25em" }}>{inline(m[9])}</span>;
  else if (m[8] === "underline") el = <u>{inline(m[9])}</u>;
  else el = <span style={{ color: colorOf[m[8]] }}>{inline(m[9])}</span>;
  return [before, <Fragment key={m.index + m[0]}>{el}</Fragment>, ...inline(after)].filter(
    (n) => n !== "",
  );
}
function Preview({ text }: { text: string }) {
  return (
    <div className="cms-zalo-preview" aria-label="Xem trước tin nhắn">
      {text.split("\n").map((line, i) => {
        const h = /^(#{1,4}) (.*)$/.exec(line);
        return (
          <div key={i}>
            {h ? (
              <strong style={{ fontSize: h[1].length === 1 ? "1.25em" : undefined }}>
                {inline(h[2])}
              </strong>
            ) : line ? (
              inline(line)
            ) : (
              <br />
            )}
          </div>
        );
      })}
    </div>
  );
}

type Chat = { chatId: string; name: string; type: string; text: string };

/** A Zalo Bot chat id (an advisor's, or with `group` the advisors' group): typed, or picked from recent chats. */
export function ZaloChatField({
  value,
  onChange,
  disabled,
  group,
}: {
  value?: string;
  onChange: (chatId: string | undefined) => void;
  disabled?: boolean;
  group?: boolean;
}) {
  const toast = useToast(),
    [busy, setBusy] = useState(false),
    [finding, setFinding] = useState(false),
    [chats, setChats] = useState<Chat[] | null>(null);
  const find = async () => {
    setFinding(true);
    try {
      const r = await command<{ chats: Chat[] }>("admin/cms/zalo-chats", {});
      const matches = r.data.chats.filter((c) => (c.type === "GROUP") === !!group);
      setChats((previous) => {
        const ids = new Set(matches.map((chat) => chat.chatId));
        return [...matches, ...(previous || []).filter((chat) => !ids.has(chat.chatId))].slice(0, 10);
      });
    } catch (e) {
      toast("danger", errorText(e, "Không đọc được tin nhắn của bot."));
    } finally {
      setFinding(false);
    }
  };
  const test = async () => {
    setBusy(true);
    try {
      await command("admin/cms/zalo-test", { chatId: value });
      toast("success", group ? "Đã gửi tin thử vào nhóm này." : "Đã gửi tin thử cho cố vấn này.");
    } catch (e) {
      toast("danger", errorText(e, "Không gửi được tin thử."));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="cms-field cms-span-2">
      <span>{group ? "Mã chat nhóm cố vấn" : "Mã chat Zalo Bot"}</span>
      <Input
        maxLength={80}
        disabled={disabled}
        value={value || ""}
        placeholder={
          group ? "Để trống sẽ dùng ZALO_BOT_CHAT_ID trong .env" : "Để trống nếu không nhận tin riêng"
        }
        aria-label={group ? "Mã chat nhóm cố vấn" : "Mã chat Zalo Bot"}
        onChange={(e) => onChange(e.target.value.trim() || undefined)}
      />
      <div className="cms-actions">
        <Button size="sm" icon="search" disabled={disabled || busy || finding} onClick={find}>
          {finding ? "Đang chờ tin nhắn…" : group ? "Tìm nhóm vừa nhắn bot" : "Tìm người vừa nhắn bot"}
        </Button>
        <Button size="sm" icon="send" disabled={disabled || busy || finding || !value} onClick={test}>
          Gửi tin thử
        </Button>
      </div>
      {finding && (
        <small role="status" className="cms-help">
          {group
            ? "Trong 30 giây tới, hãy @nhắc bot trong nhóm Zalo và gửi một tin nhắn."
            : "Trong 30 giây tới, hãy nhờ cố vấn nhắn riêng cho bot."}
        </small>
      )}
      {!finding && chats && (
        <div className="cms-actions">
          {chats.length ? (
            chats.map((c) => (
              <Button
                key={c.chatId}
                disabled={disabled || busy}
                size="sm"
                variant="ghost"
                icon="check"
                onClick={() => {
                  onChange(c.chatId);
                  setChats(null);
                }}
              >
                {c.name || c.chatId}
                {c.text ? ` · “${c.text}”` : ""}
              </Button>
            ))
          ) : (
            <small className="cms-help">
              {group
                ? "Chưa nhận được tin từ nhóm. Bấm tìm lại rồi @nhắc bot trong nhóm."
                : "Chưa có tin mới. Nhờ cố vấn nhắn bot một câu bất kỳ rồi bấm tìm lại."}
            </small>
          )}
        </div>
      )}
      {!finding && !chats && <small>
        {group
          ? "Thêm bot vào nhóm, bấm tìm rồi @nhắc bot trong nhóm và chọn tin vừa gửi."
          : "Bấm tìm, nhờ cố vấn nhắn riêng cho bot rồi chọn tên."}
      </small>}
    </div>
  );
}

/** Message the Zalo Bot posts to the advisors' group for each website booking. */
export function ZaloTemplateCard({
  payload,
  set,
  disabled,
}: {
  payload: Payload;
  set: (patch: Payload) => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null),
    toast = useToast(),
    [sending, setSending] = useState(false);
  const value: string = payload.zaloTemplate ?? DEFAULT_ZALO_TEMPLATE;
  const change = (zaloTemplate: string) =>
    set({ zaloTemplate: zaloTemplate.trim() && zaloTemplate !== DEFAULT_ZALO_TEMPLATE ? zaloTemplate : undefined });
  // Wraps the selection (or inserts at the cursor) and keeps the selection on the wrapped text.
  const wrap = (open: string, close = "") => {
    const t = ref.current;
    if (!t || disabled) return;
    const a = t.selectionStart,
      b = t.selectionEnd;
    change(value.slice(0, a) + open + value.slice(a, b) + close + value.slice(b));
    requestAnimationFrame(() => {
      t.focus();
      t.setSelectionRange(a + open.length, b + open.length);
    });
  };
  const btn = (label: ReactNode, title: string, run: () => void) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={run}
    >
      {label}
    </button>
  );
  const sendTest = async () => {
    setSending(true);
    try {
      await command("admin/cms/zalo-test", {
        template: payload.zaloTemplate || undefined,
        chatId: payload.zaloGroupChatId || undefined,
      });
      toast("success", "Đã gửi tin thử vào nhóm Zalo.");
    } catch (e) {
      toast("danger", errorText(e, "Không gửi được tin thử."));
    } finally {
      setSending(false);
    }
  };
  return (
    <Card
      title="Tin nhắn Zalo khi có lịch hẹn mới"
      description="Bot Zalo gửi tin này vào nhóm cố vấn và/hoặc cố vấn đang trực mỗi khi khách đặt lịch trên website. Bôi chọn chữ rồi bấm nút để định dạng; dòng nào có thông tin trống (ví dụ khách không ghi chú) sẽ tự ẩn."
    >
      <div className="cms-form-grid">
        <ZaloChatField
          group
          value={payload.zaloGroupChatId}
          disabled={disabled}
          onChange={(zaloGroupChatId) => set({ zaloGroupChatId })}
        />
        <Field
          label="Gửi tin tới"
          help="Mã chat riêng của từng cố vấn nhập ở tab “Số cố vấn”. Cố vấn đang trực chưa có mã chat thì tin vẫn gửi vào nhóm."
          wide
        >
          <Select
            disabled={disabled}
            value={payload.zaloTarget || "BOTH"}
            onChange={(e) =>
              set({ zaloTarget: e.target.value === "BOTH" ? undefined : e.target.value })
            }
          >
            <option value="BOTH">Nhóm + cố vấn đang trực</option>
            <option value="GROUP">Chỉ nhóm</option>
            <option value="ADVISOR">Chỉ cố vấn đang trực</option>
          </Select>
        </Field>
        <div className="cms-field cms-span-2">
          <span>Mẫu tin nhắn</span>
          <div className="cms-rte">
            <div className="cms-rte-toolbar" role="toolbar" aria-label="Định dạng tin nhắn">
              {btn(<strong>B</strong>, "In đậm", () => wrap("**", "**"))}
              {btn(<em>I</em>, "In nghiêng", () => wrap("*", "*"))}
              {btn(<u>U</u>, "Gạch chân", () => wrap("{underline}", "{/underline}"))}
              {btn(<s>S</s>, "Gạch ngang", () => wrap("~~", "~~"))}
              {btn("A+", "Chữ lớn", () => wrap("{big}", "{/big}"))}
              <span className="cms-rte-sep" />
              {COLORS.map(([k, name, c]) => (
                <Fragment key={k}>
                  {btn(<span style={{ color: c }}>A</span>, "Chữ màu " + name.toLowerCase(), () =>
                    wrap(`{${k}}`, `{/${k}}`),
                  )}
                </Fragment>
              ))}
              <span className="cms-rte-sep" />
              <select
                aria-label="Chèn thông tin lịch hẹn"
                value=""
                disabled={disabled}
                onChange={(e) => e.target.value && wrap(`{${e.target.value}}`)}
              >
                <option value="">Chèn thông tin…</option>
                {ZALO_VARS.map(([k, label]) => (
                  <option key={k} value={k}>
                    {label} {`{${k}}`}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              ref={ref}
              className="cms-zalo-input"
              rows={11}
              maxLength={2000}
              disabled={disabled}
              value={value}
              aria-label="Mẫu tin nhắn"
              onChange={(e) => change(e.target.value)}
            />
          </div>
          <small>
            {value.length}/2000 ký tự. Thông tin được chèn dạng {"{ten_khach}"}; ký hiệu định dạng do khách nhập sẽ bị lọc bỏ.
          </small>
        </div>
        <div className="cms-field cms-span-2">
          <span>Xem trước (dữ liệu mẫu)</span>
          <Preview text={previewZaloTemplate(value)} />
        </div>
        <div className="cms-actions cms-span-2">
          <Button icon="send" disabled={disabled || sending} onClick={sendTest}>
            {sending ? "Đang gửi…" : "Gửi tin thử"}
          </Button>
          <Button
            icon="revert"
            variant="ghost"
            disabled={disabled || !payload.zaloTemplate}
            onClick={() => set({ zaloTemplate: undefined })}
          >
            Khôi phục mẫu mặc định
          </Button>
        </div>
      </div>
    </Card>
  );
}
