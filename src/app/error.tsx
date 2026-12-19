"use client";
// Shown when the website content cannot be loaded (backend stopped or unreachable): the same
// layout as the 404 page with the garage's own phone and address, never the template content.
// Errors render with a 5xx status, so Google keeps the indexed pages and retries later.
import { usePathname } from "next/navigation";
import { Photo } from "@/components/ui/photo";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { site } from "@/lib/content";
import { zaloHref } from "@/lib/phone-rotation";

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
  return (
    <section className="not-found" lang="vi">
      <Photo
        src="/images/W7P9NeMMaW0raSzYV5sntMR8ZXs.webp"
        alt="Kỹ thuật viên đánh bóng xe trong xưởng chăm sóc xe chuyên nghiệp"
        priority
        sizes="100vw"
      />
      <div className="not-found-shade" />
      <div className="container">
        <p className="not-found-address">
          <Icon name="pin" />
          {site.address}, {site.city}
        </p>
        <h1>Website đang cập nhật</h1>
        <p>
          Chúng tôi đang cập nhật nội dung, vui lòng quay lại sau ít phút. Cần
          tư vấn hoặc đặt lịch, quý khách gọi {site.phone} hoặc nhắn Zalo.
        </p>
        <div className="button-row">
          <Button href={site.phoneHref} icon="phone">
            Gọi {site.phone}
          </Button>
          <Button href={zaloHref(site.phone)} variant="secondary">
            Nhắn Zalo
          </Button>
        </div>
      </div>
    </section>
  );
}
