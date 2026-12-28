import { NextResponse } from "next/server";
import { hasPermission, requirePermission } from "@/lib/adminAuth";
import { revalidatePagePaths } from "@/lib/cmsStore";
import { normalizePagePath, type PageRecord } from "@/lib/cmsTypes";
import { createEntityId } from "@/lib/db/password";
import {
  deletePage,
  getPageById,
  getSetting,
  listBlogs,
  listPages,
  listRedirects,
  recordAuditLog,
  recordRevision,
  upsertPage,
  upsertRedirect,
} from "@/lib/db/repositories";
import { validateCustomHtmlSnippet } from "@/lib/seo/html-validator";
import { validateCandidateRedirect } from "@/lib/seo/redirect-analyzer";
import { validateSchemaEntities } from "@/lib/seo/schema-validator";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("pages.read");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const page = await getPageById(id);
  if (!page) {
    return NextResponse.json(
      { ok: false, error: "Page not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, page });
}

interface UpdatePageBody extends Partial<PageRecord> {
  createSlugRedirect?: boolean;
  redirectStatusCode?: 301 | 302;
  unpublishRedirectTarget?: string;
  changeSummary?: string;
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("pages.read");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await getPageById(id);
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Page not found." },
        { status: 404 }
      );
    }

    const body = (await request.json()) as UpdatePageBody;
    const siteGlobal = await getSetting("site_global");

    const canWriteContent = hasPermission(auth.role, "pages.write_content");
    const canWriteAdvancedSeo = hasPermission(auth.role, "seo.write_advanced");
    const canWriteSchema = hasPermission(auth.role, "schema.write");
    const canWriteCustomCode =
      hasPermission(auth.role, "seo.custom_code") ||
      (auth.role === "seo_manager" && siteGlobal.allowSeoManagerCustomCode);

    // Check role boundaries cleanly
    const contentChanged =
      body.content !== undefined &&
      JSON.stringify(body.content) !== JSON.stringify(existing.content);
    if (contentChanged && !canWriteContent) {
      return NextResponse.json(
        {
          ok: false,
          error: `Role "${auth.role}" cannot modify page builder/content sections.`,
        },
        { status: 403 }
      );
    }

    const schemasChanged =
      body.schemas !== undefined &&
      JSON.stringify(body.schemas) !== JSON.stringify(existing.schemas);
    if (schemasChanged && !canWriteSchema) {
      return NextResponse.json(
        {
          ok: false,
          error: `Role "${auth.role}" does not have permission to edit Schema (JSON-LD).`,
        },
        { status: 403 }
      );
    }

    const customHeadChanged =
      body.customHead !== undefined && body.customHead !== existing.customHead;
    const customFooterChanged =
      body.customFooter !== undefined &&
      body.customFooter !== existing.customFooter;
    if ((customHeadChanged || customFooterChanged) && !canWriteCustomCode) {
      return NextResponse.json(
        {
          ok: false,
          error: `Role "${auth.role}" does not have permission to edit Custom Head/Footer code.`,
        },
        { status: 403 }
      );
    }

    // Validate Custom Head / Footer syntax
    const nextCustomHead =
      body.customHead !== undefined ? body.customHead : existing.customHead;
    const nextCustomFooter =
      body.customFooter !== undefined
        ? body.customFooter
        : existing.customFooter;

    if (customHeadChanged && nextCustomHead.trim()) {
      const check = validateCustomHtmlSnippet(nextCustomHead, "head");
      if (!check.valid) {
        return NextResponse.json(
          { ok: false, error: `Custom Head error: ${check.errors.join(" ")}` },
          { status: 400 }
        );
      }
    }
    if (customFooterChanged && nextCustomFooter.trim()) {
      const check = validateCustomHtmlSnippet(nextCustomFooter, "footer");
      if (!check.valid) {
        return NextResponse.json(
          {
            ok: false,
            error: `Custom Footer error: ${check.errors.join(" ")}`,
          },
          { status: 400 }
        );
      }
    }

    // Validate Schema Entities strictly before save
    const nextSchemas =
      body.schemas !== undefined ? body.schemas : existing.schemas;
    if (nextSchemas.length > 0 && schemasChanged) {
      const validation = validateSchemaEntities(nextSchemas);
      if (!validation.valid) {
        return NextResponse.json(
          {
            ok: false,
            error: `Schema validation failed: ${validation.errors.map((e) => e.message).join(" ")}`,
            validation,
          },
          { status: 400 }
        );
      }
    }

    // Merge SEO respecting role capabilities (Editor cannot modify canonical/robots)
    const nextSeo = body.seo ? { ...existing.seo, ...body.seo } : existing.seo;
    if (!canWriteAdvancedSeo && body.seo) {
      nextSeo.autoCanonical = existing.seo.autoCanonical;
      nextSeo.canonicalUrl = existing.seo.canonicalUrl;
      nextSeo.robotsIndex = existing.seo.robotsIndex;
      nextSeo.robotsFollow = existing.seo.robotsFollow;
      nextSeo.robotsNoArchive = existing.seo.robotsNoArchive;
      nextSeo.robotsNoSnippet = existing.seo.robotsNoSnippet;
    }

    const nextSlug =
      body.slug !== undefined && existing.slug !== "/"
        ? normalizePagePath(body.slug)
        : existing.slug;
    const slugChanged = nextSlug !== existing.slug;

    if (slugChanged) {
      const [allPages, allBlogs] = await Promise.all([
        listPages(),
        listBlogs({ includeDrafts: true }),
      ]);
      if (
        allPages.some(
          (p) => p.id !== existing.id && normalizePagePath(p.slug) === nextSlug
        )
      ) {
        return NextResponse.json(
          { ok: false, error: `Another page already uses URL "${nextSlug}".` },
          { status: 409 }
        );
      }
      if (allBlogs.some((b) => `/blogs/${b.slug}` === nextSlug)) {
        return NextResponse.json(
          {
            ok: false,
            error: `A blog post already uses URL "${nextSlug}".`,
          },
          { status: 409 }
        );
      }
    }

    // Record revision of updated state
    const updated: PageRecord = {
      ...existing,
      title:
        canWriteContent && body.title !== undefined
          ? body.title.trim() || existing.title
          : existing.title,
      slug: nextSlug,
      parentId:
        canWriteContent && body.parentId !== undefined
          ? body.parentId
          : existing.parentId,
      status:
        canWriteContent && body.status !== undefined
          ? body.status
          : existing.status,
      sortOrder: body.sortOrder ?? existing.sortOrder,
      content:
        canWriteContent && body.content !== undefined
          ? body.content
          : existing.content,
      seo: nextSeo,
      schemas: nextSchemas,
      customHead: nextCustomHead,
      customFooter: nextCustomFooter,
      sitemapInclude: canWriteAdvancedSeo
        ? body.sitemapInclude ?? existing.sitemapInclude
        : existing.sitemapInclude,
      sitemapPriority: canWriteAdvancedSeo
        ? body.sitemapPriority ?? existing.sitemapPriority
        : existing.sitemapPriority,
      sitemapChangeFreq: canWriteAdvancedSeo
        ? body.sitemapChangeFreq ?? existing.sitemapChangeFreq
        : existing.sitemapChangeFreq,
      updatedBy: auth.username,
    };

    const saved = await upsertPage(updated);

    // Handle automatic redirect when changing slug of a published page
    let createdRedirect = null;
    if (
      slugChanged &&
      existing.status === "published" &&
      body.createSlugRedirect
    ) {
      const allRedirects = await listRedirects();
      const candidate = {
        sourcePath: existing.slug,
        targetUrl: saved.slug,
        isActive: true,
      };
      const check = validateCandidateRedirect(candidate, allRedirects);
      if (check.ok) {
        const now = new Date().toISOString();
        createdRedirect = await upsertRedirect({
          id: createEntityId("red"),
          sourcePath: existing.slug,
          targetUrl: saved.slug,
          statusCode: body.redirectStatusCode === 302 ? 302 : 301,
          isActive: true,
          hits: 0,
          notes: `Auto-created when page "${saved.title}" URL changed from ${existing.slug} to ${saved.slug}`,
          createdBy: auth.username,
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    // Optional redirect when unpublishing a live page
    if (
      existing.status === "published" &&
      saved.status === "unpublished" &&
      body.unpublishRedirectTarget?.trim()
    ) {
      const allRedirects = await listRedirects();
      const target = body.unpublishRedirectTarget.trim();
      const check = validateCandidateRedirect(
        { sourcePath: saved.slug, targetUrl: target, isActive: true },
        allRedirects
      );
      if (check.ok) {
        const now = new Date().toISOString();
        createdRedirect = await upsertRedirect({
          id: createEntityId("red"),
          sourcePath: saved.slug,
          targetUrl: target,
          statusCode: body.redirectStatusCode === 302 ? 302 : 301,
          isActive: true,
          hits: 0,
          notes: `Created on unpublish of "${saved.title}"`,
          createdBy: auth.username,
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    await recordRevision({
      entityType: "page",
      entityId: saved.id,
      snapshot: saved,
      changeSummary:
        body.changeSummary ||
        (slugChanged
          ? `Changed URL ${existing.slug} → ${saved.slug}`
          : `Updated page "${saved.title}"`),
      createdBy: auth.username,
      createdByRole: auth.role,
    });
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "page.update",
      entityType: "page",
      entityId: saved.id,
      details: {
        slug: saved.slug,
        previousSlug: slugChanged ? existing.slug : undefined,
        status: saved.status,
      },
    });
    revalidatePagePaths(saved.slug, existing.slug);

    return NextResponse.json({
      ok: true,
      page: saved,
      redirect: createdRedirect,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to update page.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("pages.delete");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const page = await getPageById(id);
    if (!page) {
      return NextResponse.json(
        { ok: false, error: "Page not found." },
        { status: 404 }
      );
    }
    if (!page.isDeletable || page.slug === "/") {
      return NextResponse.json(
        {
          ok: false,
          error: `Core page "${page.title}" (${page.slug}) is protected and cannot be deleted.`,
        },
        { status: 400 }
      );
    }

    const url = new URL(request.url);
    const redirectTo = url.searchParams.get("redirectTo")?.trim() || "";
    const reassignChildren = url.searchParams.get("reassignChildren") === "1";

    const allPages = await listPages();
    const children = allPages.filter((p) => p.parentId === page.id);
    if (children.length > 0 && !reassignChildren) {
      return NextResponse.json(
        {
          ok: false,
          error: `Page has ${children.length} child subpage(s). Reassign or confirm child detachment first.`,
          childCount: children.length,
        },
        { status: 409 }
      );
    }

    // Record final snapshot before deletion
    await recordRevision({
      entityType: "page",
      entityId: page.id,
      snapshot: page,
      changeSummary: `Deleted page "${page.title}" (${page.slug})`,
      createdBy: auth.username,
      createdByRole: auth.role,
    });

    await deletePage(page.id);

    let createdRedirect = null;
    if (redirectTo) {
      const allRedirects = await listRedirects();
      const check = validateCandidateRedirect(
        { sourcePath: page.slug, targetUrl: redirectTo, isActive: true },
        allRedirects
      );
      if (check.ok) {
        const now = new Date().toISOString();
        createdRedirect = await upsertRedirect({
          id: createEntityId("red"),
          sourcePath: page.slug,
          targetUrl: redirectTo,
          statusCode: 301,
          isActive: true,
          hits: 0,
          notes: `Created on deletion of "${page.title}"`,
          createdBy: auth.username,
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "page.delete",
      entityType: "page",
      entityId: page.id,
      details: { slug: page.slug, redirectTo: redirectTo || null },
    });
    revalidatePagePaths(page.slug);

    return NextResponse.json({
      ok: true,
      deletedId: page.id,
      redirect: createdRedirect,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to delete page.",
      },
      { status: 500 }
    );
  }
}
