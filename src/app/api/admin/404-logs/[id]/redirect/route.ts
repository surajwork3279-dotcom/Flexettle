import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import { normalizePagePath } from "@/lib/cmsTypes";
import { createEntityId } from "@/lib/db/password";
import {
  listNotFoundLogs,
  listRedirects,
  recordAuditLog,
  updateNotFoundLog,
  upsertRedirect,
} from "@/lib/db/repositories";
import { validateCandidateRedirect } from "@/lib/seo/redirect-analyzer";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("technical_seo.write");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const logs = await listNotFoundLogs();
    const log = logs.find((item) => item.id === id);
    if (!log) {
      return NextResponse.json(
        { ok: false, error: "404 log entry not found." },
        { status: 404 }
      );
    }

    const body = (await request.json()) as {
      targetUrl?: string;
      statusCode?: number;
      notes?: string;
    };

    const existingRedirects = await listRedirects();
    const check = validateCandidateRedirect(
      {
        sourcePath: log.path,
        targetUrl: body.targetUrl || "",
        isActive: true,
      },
      existingRedirects
    );
    if (!check.ok) {
      return NextResponse.json(
        { ok: false, error: check.error, cycle: check.cycle },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const targetClean = (body.targetUrl || "").trim().startsWith("http")
      ? (body.targetUrl || "").trim()
      : normalizePagePath(body.targetUrl || "");

    const redirect = await upsertRedirect({
      id: createEntityId("red"),
      sourcePath: normalizePagePath(log.path),
      targetUrl: targetClean,
      statusCode: body.statusCode === 302 ? 302 : 301,
      isActive: true,
      hits: 0,
      notes: body.notes?.trim() || `1-click redirect from 404 monitor (${log.hitCount} hits)`,
      createdBy: auth.username,
      createdAt: now,
      updatedAt: now,
    });

    const updatedLog = await updateNotFoundLog(log.id, {
      status: "redirected",
      redirectId: redirect.id,
    });

    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "404.create_redirect",
      entityType: "404_log",
      entityId: log.id,
      details: { path: log.path, targetUrl: redirect.targetUrl, redirectId: redirect.id },
    });

    return NextResponse.json(
      {
        ok: true,
        redirect,
        log: updatedLog,
        chainWarning: check.chainWarning,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to create redirect from 404.",
      },
      { status: 500 }
    );
  }
}
