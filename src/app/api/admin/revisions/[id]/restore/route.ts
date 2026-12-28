import { NextResponse } from "next/server";
import { hasPermission, requirePermission } from "@/lib/adminAuth";
import {
  revalidateAllPublicPaths,
  revalidateBlogPaths,
  revalidatePagePaths,
  revalidatePropertyPaths,
} from "@/lib/cmsStore";
import type { PropertyItem } from "@/data/flexettle";
import type {
  BlogPost,
  PageRecord,
  RedirectRule,
  SettingsKey,
  SiteSettingsBundle,
} from "@/lib/cmsTypes";
import {
  getAllSettings,
  getPageById,
  getRevisionById,
  listBlogs,
  listProperties,
  recordAuditLog,
  recordRevision,
  saveBlog,
  saveProperty,
  saveSetting,
  upsertPage,
  upsertRedirect,
} from "@/lib/db/repositories";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("revisions.read");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const rev = await getRevisionById(id);
  if (!rev) {
    return NextResponse.json(
      { ok: false, error: "Revision not found." },
      { status: 404 }
    );
  }

  const canAll = hasPermission(auth.role, "revisions.restore_all");
  const canSeo = hasPermission(auth.role, "revisions.restore_seo");
  const canContent = hasPermission(auth.role, "revisions.restore_content");

  try {
    if (rev.entityType === "page") {
      if (!canAll && !canContent && !canSeo) {
        return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
      }
      const targetSnap = rev.snapshot as PageRecord;
      const current = await getPageById(targetSnap.id);

      // Save current state as safety revision before restoring
      if (current) {
        await recordRevision({
          entityType: "page",
          entityId: current.id,
          snapshot: current,
          changeSummary: `Safety snapshot before restoring v${rev.versionNumber}`,
          createdBy: auth.username,
          createdByRole: auth.role,
        });
      }

      // If SEO Manager restores, only revert SEO/schema fields; Admin/Editor restore full snapshot
      const toRestore: PageRecord =
        !canAll && canSeo && !canContent && current
          ? {
              ...current,
              seo: targetSnap.seo,
              schemas: targetSnap.schemas,
              sitemapInclude: targetSnap.sitemapInclude,
              sitemapPriority: targetSnap.sitemapPriority,
              sitemapChangeFreq: targetSnap.sitemapChangeFreq,
              updatedBy: auth.username,
            }
          : { ...targetSnap, updatedBy: auth.username };

      const saved = await upsertPage(toRestore);
      revalidatePagePaths(saved.slug, current?.slug);
    } else if (rev.entityType === "blog") {
      if (!canAll && !canContent && !canSeo) {
        return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
      }
      const snap = rev.snapshot as BlogPost;
      const allBlogs = await listBlogs({ includeDrafts: true });
      const current = allBlogs.find((b) => b.slug === snap.slug);
      if (current) {
        await recordRevision({
          entityType: "blog",
          entityId: current.slug,
          snapshot: current,
          changeSummary: `Safety snapshot before restoring v${rev.versionNumber}`,
          createdBy: auth.username,
          createdByRole: auth.role,
        });
      }
      await saveBlog(snap, snap.slug);
      revalidateBlogPaths(snap.slug);
    } else if (rev.entityType === "property") {
      if (!canAll && !canContent) {
        return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
      }
      const snap = rev.snapshot as PropertyItem;
      const current = (await listProperties()).find((p) => p.slug === snap.slug);
      if (current) {
        await recordRevision({
          entityType: "property",
          entityId: current.slug,
          snapshot: current,
          changeSummary: `Safety snapshot before restoring v${rev.versionNumber}`,
          createdBy: auth.username,
          createdByRole: auth.role,
        });
      }
      await saveProperty(snap, snap.slug, { username: auth.username, role: auth.role });
      revalidatePropertyPaths(snap.slug);
    } else if (rev.entityType === "settings") {
      const key = rev.entityId as SettingsKey;
      if (!canAll && !(canSeo && (key === "robots_txt" || key === "tracking"))) {
        return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
      }
      const allSettings = await getAllSettings();
      await recordRevision({
        entityType: "settings",
        entityId: key,
        snapshot: allSettings[key],
        changeSummary: `Safety snapshot before restoring v${rev.versionNumber}`,
        createdBy: auth.username,
        createdByRole: auth.role,
      });
      await saveSetting(
        key,
        rev.snapshot as SiteSettingsBundle[typeof key],
        auth.username
      );
      revalidateAllPublicPaths();
    } else if (rev.entityType === "redirect") {
      if (!canAll && !canSeo) {
        return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
      }
      await upsertRedirect(rev.snapshot as RedirectRule);
    }

    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "revision.restore",
      entityType: rev.entityType,
      entityId: rev.entityId,
      details: { revisionId: rev.id, versionNumber: rev.versionNumber },
    });

    return NextResponse.json({ ok: true, restoredRevision: rev });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to restore revision.",
      },
      { status: 500 }
    );
  }
}
