import { publicContent } from "@/lib/public-cms";
import { parseJsonLd } from "@/lib/service-seo";
import { JsonLd } from "./json-ld";

/** Extra JSON-LD typed in Admin › SEO for a fixed page (keyed by its SEO path, e.g. "/about"). */
export async function PageJsonLd({ path }: { path: string }) {
  const d = (await publicContent()).find(
    (d) => d.kind === "SEO" && d.key === path && !d.withdrawn,
  );
  const blocks = parseJsonLd(String(d?.payload?.seoSchema || "")).blocks || [];
  return blocks.map((block, i) => <JsonLd key={i} data={block} />);
}
