// "Website đang cập nhật": the 404 page layout with the garage's own phone and address,
// shown when the backend is down (src/proxy.ts) or the content fails to load (app/error.tsx).
import { Photo } from "@/components/ui/photo";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { site } from "@/lib/content";
import { zaloHref } from "@/lib/phone-rotation";

export function Maintenance() {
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
