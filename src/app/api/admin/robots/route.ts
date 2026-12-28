import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import type { RobotsTxtSettings } from "@/lib/cmsTypes";
import {
  getAllSettings,
  recordAuditLog,
  recordRevision,
  saveSetting,
} from "@/lib/db/repositories";
import { renderRobotsTxt } from "@/lib/seo/metadata";

export async function GET() {
  const auth = await requirePermission("technical_seo.read");
  if (!auth.ok) return auth.response;

  const settings = await getAllSettings();
  return NextResponse.json({
    ok: true,
    robots: settings.robots_txt,
    preview: renderRobotsTxt(settings.robots_txt, settings.site_global),
    discourageSearchEngines: settings.site_global.discourageSearchEngines,
  });
}

export async function PUT(request: Request) {
  const auth = await requirePermission("technical_seo.write");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as RobotsTxtSettings;
    const saved = await saveSetting("robots_txt", body, auth.username);
    const settings = await getAllSettings();
    const preview = renderRobotsTxt(saved, settings.site_global);

    await recordRevision({
      entityType: "settings",
      entityId: "robots_txt",
      snapshot: saved,
      changeSummary: "Updated robots.txt configuration",
      createdBy: auth.username,
      createdByRole: auth.role,
    });
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "robots.update",
      entityType: "settings",
      entityId: "robots_txt",
    });

    try {
      revalidatePath("/robots.txt");
    } catch {
      // ignore
    }

    return NextResponse.json({ ok: true, robots: saved, preview });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to save robots.txt.",
      },
      { status: 500 }
    );
  }
}
