import { permanentRedirect } from "next/navigation";

// Category pages moved to /phu-kien/<slug>; earlier links keep working.
export default async function OldCategoryPath({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  permanentRedirect("/phu-kien/" + slug);
}
