import type { Metadata } from "next";
import { VehicleLookup } from "@/components/pages/vehicle-lookup";
import { publicMetadata } from "@/lib/public-cms";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { pageDefaultsFor } from "@/lib/page-seo";

export const generateMetadata = (): Promise<Metadata> =>
  publicMetadata("/tra-cuu", pageDefaultsFor("/tra-cuu"));

// Section styles come from the homepage theme (.home-page), like /phu-kien.
export default function VehicleLookupPage() {
  return (
    <div className="home-page lookup-page" lang="vi">
      <PageJsonLd path="/tra-cuu" />
      <VehicleLookup />
    </div>
  );
}
