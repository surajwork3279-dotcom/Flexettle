import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import { createEntityId } from "@/lib/db/password";
import {
  getPageById,
  listPages,
  recordAuditLog,
  recordRevision,
  upsertPage,
} from "@/lib/db/repositories";
import { normalizePagePath, type PageRecord } from "@/lib/cmsTypes";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("pages.write_content");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const source = await getPageById(id);
  if (!source) {
    return NextResponse.json(
      { ok: false, error: "Source page not found." },
      { status: 404 }
    );
  }

  const existing = await listPages();
  const usedSlugs = new Set(existing.map((p) => normalizePagePath(p.slug)));
  const baseSlug =
    source.slug === "/" ? "/home-copy" : `${source.slug}-copy`;
  let candidate = baseSlug;
  let counter = 2;
  while (usedSlugs.has(candidate)) {
    candidate = `${baseSlug}-${counter}`;
    counter++;
  }

  const now = new Date().toISOString();
  const copy: PageRecord = {
    ...JSON.parse(JSON.stringify(source)),
    id: createEntityId("page"),
    slug: candidate,
    title: `${source.title} (Copy)`,
    pageType: "custom",
    status: "draft",
    isDeletable: true,
    publishedAt: null,
    createdBy: auth.username,
    updatedBy: auth.username,
    createdAt: now,
    updatedAt: now,
  };

  const saved = await upsertPage(copy);
  await recordRevision({
    entityType: "page",
    entityId: saved.id,
    snapshot: saved,
    changeSummary: `Duplicated from "${source.title}" (${source.slug})`,
    createdBy: auth.username,
    createdByRole: auth.role,
  });
  await recordAuditLog({
    userId: auth.user.id,
    username: auth.username,
    role: auth.role,
    action: "page.duplicate",
    entityType: "page",
    entityId: saved.id,
    details: { fromId: source.id, slug: saved.slug },
  });

  return NextResponse.json({ ok: true, page: saved }, { status: 201 });
}
