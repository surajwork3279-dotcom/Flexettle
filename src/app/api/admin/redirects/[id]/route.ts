import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import { normalizePagePath } from "@/lib/cmsTypes";
import {
  deleteRedirect,
  listRedirects,
  recordAuditLog,
  upsertRedirect,
} from "@/lib/db/repositories";
import { validateCandidateRedirect } from "@/lib/seo/redirect-analyzer";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("technical_seo.write");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const all = await listRedirects();
    const existing = all.find((r) => r.id === id);
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Redirect rule not found." },
        { status: 404 }
      );
    }

    const body = (await request.json()) as {
      sourcePath?: string;
      targetUrl?: string;
      statusCode?: number;
      isActive?: boolean;
      notes?: string;
    };

    const nextSource = body.sourcePath ?? existing.sourcePath;
    const nextTarget = body.targetUrl ?? existing.targetUrl;
    const nextActive = body.isActive ?? existing.isActive;

    const check = validateCandidateRedirect(
      { id, sourcePath: nextSource, targetUrl: nextTarget, isActive: nextActive },
      all
    );
    if (!check.ok) {
      return NextResponse.json(
        { ok: false, error: check.error, cycle: check.cycle },
        { status: 400 }
      );
    }

    const saved = await upsertRedirect({
      ...existing,
      sourcePath: normalizePagePath(nextSource),
      targetUrl: nextTarget.trim().startsWith("http")
        ? nextTarget.trim()
        : normalizePagePath(nextTarget),
      statusCode:
        body.statusCode === 302
          ? 302
          : body.statusCode === 301
            ? 301
            : existing.statusCode,
      isActive: nextActive,
      notes: body.notes !== undefined ? body.notes.trim() : existing.notes,
    });

    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "redirect.update",
      entityType: "redirect",
      entityId: saved.id,
      details: { sourcePath: saved.sourcePath, targetUrl: saved.targetUrl },
    });

    return NextResponse.json({
      ok: true,
      redirect: saved,
      chainWarning: check.chainWarning,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to update redirect.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("technical_seo.write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const ok = await deleteRedirect(id);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "Redirect rule not found." },
      { status: 404 }
    );
  }
  await recordAuditLog({
    userId: auth.user.id,
    username: auth.username,
    role: auth.role,
    action: "redirect.delete",
    entityType: "redirect",
    entityId: id,
  });
  return NextResponse.json({ ok: true, deletedId: id });
}
