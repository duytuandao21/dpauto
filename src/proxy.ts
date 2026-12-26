import { NextResponse, type NextRequest } from "next/server";

// Public pages are cached (ISR) and Next keeps serving the last good copy when the backend is
// down, so the backend is checked here and every public URL shows the maintenance page instead.
const origin = process.env.API_INTERNAL_URL || "http://127.0.0.1:4002";
const PAGE = "/website-dang-cap-nhat";
let checkedAt = 0;
// null until the first check, so pages cached before this process started (or built while the
// backend was down) are also thrown away once the backend answers.
let up: boolean | null = null;

async function backendUp() {
  if (process.env.NEXT_PUBLIC_API_ENABLED !== "true") return false;
  // shortcut: per-process 5s cache of the health check, fine for one `next start` instance.
  if (up !== null && Date.now() - checkedAt < 5000) return up;
  const was = up;
  try {
    const r = await fetch(`${origin}/api/v1/internal/health/ready`, {
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });
    up = r.ok;
  } catch {
    up = false;
  }
  checkedAt = Date.now();
  // Backend just came back: expire every cached page first, so this request already renders
  // fresh content instead of the copy cached before (stale-while-revalidate would serve it once).
  // Not request.url: behind Nginx it says https, but this port only speaks http.
  if (up && was !== true)
    try {
      const r = await fetch(`http://127.0.0.1:${process.env.PORT || 4001}/api/revalidate`, {
        method: "POST",
        headers: { "x-revalidate-secret": process.env.REVALIDATE_SECRET || "" },
        signal: AbortSignal.timeout(2000),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
    } catch (e) {
      console.warn("[proxy] Không xoá được trang đã lưu cũ:", (e as Error).message);
    }
  return up;
}

export async function proxy(request: NextRequest) {
  const onPage = request.nextUrl.pathname === PAGE;
  if (await backendUp())
    return onPage
      ? NextResponse.redirect(new URL("/", request.url))
      : NextResponse.next();
  if (onPage) return NextResponse.next();
  return NextResponse.rewrite(new URL(PAGE, request.url), {
    status: 503,
    headers: { "Retry-After": "300", "Cache-Control": "no-store" },
  });
}

export const config = {
  // Only public pages: not the staff apps (they show their own connection errors), API routes,
  // Next assets, the logo route or files with an extension (images, robots.txt, sitemap.xml).
  matcher: [
    "/((?!admin|co-van|dieu-hanh|api|_next|site-logo|.*\\..*).*)",
  ],
};
