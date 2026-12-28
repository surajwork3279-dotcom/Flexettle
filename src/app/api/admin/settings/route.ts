import { NextResponse } from "next/server";
import { hasPermission, requireAdminSession } from "@/lib/adminAuth";
import { revalidateAllPublicPaths } from "@/lib/cmsStore";
import type {
  SettingsKey,
  SiteGlobalSettings,
  SiteSettingsBundle,
  TrackingSettings,
} from "@/lib/cmsTypes";
import {
  getAllSettings,
  recordAuditLog,
  recordRevision,
  saveSetting,
} from "@/lib/db/repositories";
import {
  validateCustomHtmlSnippet,
  validateTrackingConfig,
} from "@/lib/seo/html-validator";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const settings = await getAllSettings();
  return NextResponse.json({ ok: true, settings });
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      key?: SettingsKey;
      value?: unknown;
    };
    const key = body.key;
    if (!key || body.value === undefined) {
      return NextResponse.json(
        { ok: false, error: "Settings key and value are required." },
        { status: 400 }
      );
    }

    const currentAll = await getAllSettings();

    if (key === "site_global" || key === "navigation") {
      if (!hasPermission(auth.role, "settings.write_global")) {
        return NextResponse.json(
          {
            ok: false,
            error: `Forbidden. Role "${auth.role}" cannot modify ${key}.`,
          },
          { status: 403 }
        );
      }

      if (key === "site_global") {
        const g = body.value as SiteGlobalSettings;
        if (g.globalCustomHead?.trim()) {
          const chk = validateCustomHtmlSnippet(g.globalCustomHead, "head");
          if (!chk.valid) {
            return NextResponse.json(
              { ok: false, error: `Global Custom Head invalid: ${chk.errors.join(" ")}` },
              { status: 400 }
            );
          }
        }
        if (g.globalCustomFooter?.trim()) {
          const chk = validateCustomHtmlSnippet(g.globalCustomFooter, "footer");
          if (!chk.valid) {
            return NextResponse.json(
              { ok: false, error: `Global Custom Footer invalid: ${chk.errors.join(" ")}` },
              { status: 400 }
            );
          }
        }
      }
    } else if (key === "global_testimonials" || key === "global_faqs") {
      if (!hasPermission(auth.role, "settings.write_content")) {
        return NextResponse.json(
          {
            ok: false,
            error: `Forbidden. Role "${auth.role}" cannot modify ${key}.`,
          },
          { status: 403 }
        );
      }
    } else if (key === "robots_txt") {
      if (!hasPermission(auth.role, "technical_seo.write")) {
        return NextResponse.json(
          {
            ok: false,
            error: `Forbidden. Role "${auth.role}" cannot modify robots.txt.`,
          },
          { status: 403 }
        );
      }
    } else if (key === "tracking") {
      if (!hasPermission(auth.role, "tracking.write_ids")) {
        return NextResponse.json(
          {
            ok: false,
            error: `Forbidden. Role "${auth.role}" cannot modify Tracking & Integrations.`,
          },
          { status: 403 }
        );
      }
      const nextTracking = body.value as TrackingSettings;
      const customChanged =
        JSON.stringify(nextTracking.customTags || []) !==
        JSON.stringify(currentAll.tracking.customTags || []);
      if (customChanged && !hasPermission(auth.role, "tracking.write_custom")) {
        return NextResponse.json(
          {
            ok: false,
            error: "Only Admins can add or modify custom raw tracking scripts.",
          },
          { status: 403 }
        );
      }
      const validation = validateTrackingConfig(nextTracking);
      if (!validation.valid) {
        return NextResponse.json(
          {
            ok: false,
            error: validation.errors.join(" "),
            warnings: validation.warnings,
          },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { ok: false, error: `Unknown settings key "${String(key)}".` },
        { status: 400 }
      );
    }

    const saved = await saveSetting(
      key,
      body.value as SiteSettingsBundle[typeof key],
      auth.username
    );

    await recordRevision({
      entityType: "settings",
      entityId: key,
      snapshot: saved,
      changeSummary: `Updated setting "${key}"`,
      createdBy: auth.username,
      createdByRole: auth.role,
    });
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "settings.update",
      entityType: "settings",
      entityId: key,
    });
    revalidateAllPublicPaths();

    return NextResponse.json({ ok: true, key, value: saved });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to save settings.",
      },
      { status: 500 }
    );
  }
}
