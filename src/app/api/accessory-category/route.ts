import { permanentRedirect, redirect } from "next/navigation";
import { publicFeed } from "@/lib/public-cms";
import { siteCatalog } from "@/lib/site-content";

// Old links (/phu-kien?danh-muc=<name>) are rewritten here (next.config.ts) so /phu-kien itself stays cached.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const wanted = params.get("danh-muc");
  params.delete("danh-muc");
  const match = siteCatalog(await publicFeed()).categories.find((c) => c.name === wanted);
  const query = params.size ? "?" + params : "";
  if (match) permanentRedirect("/phu-kien/" + match.slug + query);
  redirect("/phu-kien" + query);
}
