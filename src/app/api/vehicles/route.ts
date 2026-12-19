import { publicFeed } from "@/lib/public-cms";

const empty = { items: [], assets: {} };
import { siteVehicles } from "@/lib/site-content";

// Makes/models for the advisor forms, read from the cached CMS feed instead of the whole manifest.
export async function GET() {
  // Backend down: the built-in makes/models.
  return Response.json(siteVehicles(await publicFeed().catch(() => empty)));
}
