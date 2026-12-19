"use client";
import { defaultSettings } from "@/lib/cms-defaults";
import { DocumentEditor } from "../editor";
import { Card, Field, Select } from "../ui";

// Theme keys must match `decoration` in backend/src/cms-contracts.ts.
const themes = [
  { value: "", label: "Bình thường (không trang trí)" },
  { value: "christmas", label: "Giáng sinh – vòng thông trên header, tuyết rơi" },
];

/** Seasonal look of the public website, stored on the site settings document. */
export function DecorationPage() {
  return (
    <DocumentEditor
      kind="SETTINGS"
      docKey="site"
      hideToggle={false}
      title={() => "Trang trí website"}
      description="Trang trí theo dịp lễ cho header và hiệu ứng toàn trang. Chọn “Bình thường” để trở lại giao diện thường."
      defaults={defaultSettings}
      previewPath={() => "/"}
      render={({ payload, set, disabled }) => (
        <Card
          title="Chủ đề trang trí"
          description="Áp dụng cho toàn bộ website công khai sau khi bấm Lưu. Trang quản trị không thay đổi."
        >
          <div className="cms-form-grid">
            <Field label="Chủ đề đang dùng" wide>
              <Select
                disabled={disabled}
                value={payload.decoration || ""}
                onChange={(e) =>
                  set({ decoration: e.target.value || undefined })
                }
              >
                {themes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </Card>
      )}
    />
  );
}
