import { getAllSettings } from "@/lib/db/repositories";
import { renderRobotsTxt } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getAllSettings();
  const body = renderRobotsTxt(settings.robots_txt, settings.site_global);
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
