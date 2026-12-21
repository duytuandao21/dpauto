import type { Metadata } from "next";
import { ServicesBanner, ServicesList } from "@/components/sections/services";
import { WorkFinalCTA } from "@/components/sections/our-work-motion";
import { publicMetadata } from "@/lib/public-cms";
import { PageJsonLd } from "@/components/seo/page-json-ld";
import { pageDefaultsFor } from "@/lib/page-seo";

// SEO settings saved in the admin stay keyed by the old path "/services".
export const generateMetadata = async (): Promise<Metadata> => ({
  ...(await publicMetadata("/services", pageDefaultsFor("/services"))),
  alternates: { canonical: "/dich-vu" },
});
export default function ServicesPage() {
  return (
    <div className="services-page">
      <PageJsonLd path="/services" />
      <ServicesBanner />
      <ServicesList />
      <WorkFinalCTA />
    </div>
  );
}
