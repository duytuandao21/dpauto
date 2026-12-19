import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { CMS_TAG, clearLiveFeed } from "@/lib/public-cms";

// Called by the backend after every CMS write so the public website shows the change at once.
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET || "",
    given = Buffer.from(request.headers.get("x-revalidate-secret") || "");
  if (
    secret.length < 32 ||
    given.length !== Buffer.byteLength(secret) ||
    !timingSafeEqual(given, Buffer.from(secret))
  )
    return new Response(null, { status: 401 });
  clearLiveFeed();
  revalidateTag(CMS_TAG, { expire: 0 });
  // Pages rendered from the in-memory feed made no tagged fetch, so the tag alone would miss them.
  revalidatePath("/", "layout");
  return new Response(null, { status: 204 });
}
