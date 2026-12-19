"use client";
// Shown when the website content cannot be loaded (backend stopped or unreachable).
// Errors render with a 5xx status, so Google keeps the indexed pages and retries later.
import { usePathname } from "next/navigation";
import { Maintenance } from "@/components/sections/maintenance";

export default function SiteError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  // The admin has no error page of its own; it gets a plain retry instead of the public page.
  if (usePathname().startsWith("/admin"))
    return (
      <div className="adm-empty">
        <h1>Chưa thể hiển thị nội dung</h1>
        <p>Không kết nối được máy chủ. Vui lòng thử lại.</p>
        <button className="adm-btn adm-primary" onClick={retry}>
          Thử lại
        </button>
      </div>
    );
  return <Maintenance />;
}
