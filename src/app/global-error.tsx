"use client";
// Replaces the root layout when it fails, so it brings its own <html>, <body> and styles;
// otherwise Next shows its unstyled built-in 500 page.
import "@/styles/fonts.css";
import "@/styles/globals.css";
import { Maintenance } from "@/components/sections/maintenance";

export default function GlobalError() {
  return (
    <html lang="vi">
      <body className="dpauto-theme">
        <title>Website đang cập nhật | DPAuto</title>
        <Maintenance />
      </body>
    </html>
  );
}
