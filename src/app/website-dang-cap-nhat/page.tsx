import type { Metadata } from "next";
import { Maintenance } from "@/components/sections/maintenance";

// src/proxy.ts shows this page (with a 503 status) for every public URL while the backend is down.
export const metadata: Metadata = {
  title: "Website đang cập nhật",
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return <Maintenance />;
}
