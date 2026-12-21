import type { Metadata, Viewport } from "next";
import "@/styles/fonts.css";
import "@/styles/globals.css";
import { siteDescription } from "@/lib/page-seo";

export const metadata: Metadata = {
  // Canonical URLs are relative; the public domain makes them absolute.
  ...(process.env.NEXT_PUBLIC_SITE_URL
    ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) }
    : {}),
  title: "DPAuto – Trạm Dịch Vụ Toàn Trung | Bảo dưỡng, sửa chữa và chăm sóc ô tô",
  description: siteDescription,
  // The favicon (or logo) uploaded in "Cài đặt website", or the built-in logo.
  icons: { icon: "/site-logo/favicon" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e20000",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="dpauto-theme">{children}</body>
    </html>
  );
}
