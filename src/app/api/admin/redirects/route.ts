import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import { normalizePagePath, type RedirectRule } from "@/lib/cmsTypes";
import { createEntityId } from "@/lib/db/password";
import {
  listBlogs,
  listPages,
  listRedirects,
  recordAuditLog,
  recordRevision,
  upsertRedirect,
} from "@/lib/db/repositories";
import {
  analyzeRedirectGraph,
  validateCandidateRedirect,
} from "@/lib/seo/redirect-analyzer";

export async function GET() {
  const auth = await requirePermission("technical_seo.read");
  if (!auth.ok) return auth.response;

  const [redirects, pages, blogs] = await Promise.all([
    listRedirects(),
    listPages(),
    listBlogs({ includeDrafts: false }),
  ]);

  const publishedPaths = new Set<string>([
    ...pages.filter((p) => p.status === "published").map((p) => normalizePagePath(p.slug)),
    ...blogs.map((b) => `/blogs/${b.slug}`),
  ]);

  const analysis = analyzeRedirectGraph(redirects, publishedPaths);
  return NextResponse.json({ ok: true, redirects, analysis });
}

export async function POST(request: Request) {
  const auth = await requirePermission("technical_seo.write");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      sourcePath?: string;
      targetUrl?: string;
      statusCode?: number;
      isActive?: boolean;
      notes?: string;
    };

    const existing = await listRedirects();
    const validation = validateCandidateRedirect(
      {
        sourcePath: body.sourcePath || "",
        targetUrl: body.targetUrl || "",
        isActive: body.isActive ?? true,
      },
      existing
    );

    if (!validation.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: validation.error,
          cycle: validation.cycle,
        },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const rule: RedirectRule = {
      id: createEntityId("red"),
      sourcePath: normalizePagePath(body.sourcePath || ""),
      targetUrl: (body.targetUrl || "").trim().startsWith("http")
        ? (body.targetUrl || "").trim()
        : normalizePagePath(body.targetUrl || ""),
      statusCode: body.statusCode === 302 ? 302 : 301,
      isActive: body.isActive ?? true,
      hits: 0,
      notes: (body.notes || "").trim(),
      createdBy: auth.username,
      createdAt: now,
      updatedAt: now,
    };

    const saved = await upsertRedirect(rule);
    await recordRevision({
      entityType: "redirect",
      entityId: saved.id,
      snapshot: saved,
      changeSummary: `Created ${saved.statusCode} redirect ${saved.sourcePath} → ${saved.targetUrl}`,
      createdBy: auth.username,
      createdByRole: auth.role,
    });
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "redirect.create",
      entityType: "redirect",
      entityId: saved.id,
      details: {
        sourcePath: saved.sourcePath,
        targetUrl: saved.targetUrl,
        statusCode: saved.statusCode,
      },
    });

    return NextResponse.json(
      { ok: true, redirect: saved, chainWarning: validation.chainWarning },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to create redirect.",
      },
      { status: 500 }
    );
  }
}
