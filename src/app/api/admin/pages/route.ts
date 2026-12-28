import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import { revalidatePagePaths } from "@/lib/cmsStore";
import {
  createDefaultSeo,
  normalizePagePath,
  type PageRecord,
} from "@/lib/cmsTypes";
import { createEntityId } from "@/lib/db/password";
import {
  listBlogs,
  listPages,
  listRedirects,
  recordAuditLog,
  recordRevision,
  upsertPage,
} from "@/lib/db/repositories";
import { validateCustomHtmlSnippet } from "@/lib/seo/html-validator";
import { validateSchemaEntities } from "@/lib/seo/schema-validator";

const RESERVED_SLUGS = new Set(["/admin", "/api", "/robots.txt", "/sitemap.xml"]);

export async function GET() {
  const auth = await requirePermission("pages.read");
  if (!auth.ok) return auth.response;

  const pages = await listPages();
  return NextResponse.json({ ok: true, pages });
}

export async function POST(request: Request) {
  const auth = await requirePermission("pages.write_content");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as Partial<PageRecord>;
    const title = (body.title || "").trim();
    const rawSlug = body.slug || title;
    const cleanSlug = normalizePagePath(rawSlug);

    if (!title || !cleanSlug || cleanSlug === "/") {
      return NextResponse.json(
        { ok: false, error: "Page title and a non-root URL slug are required." },
        { status: 400 }
      );
    }

    if (
      RESERVED_SLUGS.has(cleanSlug) ||
      cleanSlug.startsWith("/admin/") ||
      cleanSlug.startsWith("/api/")
    ) {
      return NextResponse.json(
        { ok: false, error: `URL path "${cleanSlug}" is reserved.` },
        { status: 400 }
      );
    }

    const [existingPages, existingBlogs, existingRedirects] = await Promise.all([
      listPages(),
      listBlogs({ includeDrafts: true }),
      listRedirects(),
    ]);

    if (existingPages.some((p) => normalizePagePath(p.slug) === cleanSlug)) {
      return NextResponse.json(
        { ok: false, error: `A page already uses URL "${cleanSlug}".` },
        { status: 409 }
      );
    }
    if (existingBlogs.some((b) => `/blogs/${b.slug}` === cleanSlug)) {
      return NextResponse.json(
        { ok: false, error: `A blog post already uses URL "${cleanSlug}".` },
        { status: 409 }
      );
    }
    if (
      existingRedirects.some(
        (r) => r.isActive && normalizePagePath(r.sourcePath) === cleanSlug
      )
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: `An active redirect already uses source path "${cleanSlug}". Remove or edit the redirect first.`,
        },
        { status: 409 }
      );
    }

    // Custom head/footer RBAC check
    const customHead = (body.customHead || "").trim();
    const customFooter = (body.customFooter || "").trim();
    if ((customHead || customFooter) && auth.role !== "admin") {
      return NextResponse.json(
        { ok: false, error: "Only Admins can set custom Head/Footer code." },
        { status: 403 }
      );
    }
    if (customHead) {
      const hc = validateCustomHtmlSnippet(customHead, "head");
      if (!hc.valid) {
        return NextResponse.json(
          { ok: false, error: `Invalid Custom Head: ${hc.errors.join(" ")}` },
          { status: 400 }
        );
      }
    }
    if (customFooter) {
      const fc = validateCustomHtmlSnippet(customFooter, "footer");
      if (!fc.valid) {
        return NextResponse.json(
          { ok: false, error: `Invalid Custom Footer: ${fc.errors.join(" ")}` },
          { status: 400 }
        );
      }
    }

    const schemas = Array.isArray(body.schemas) ? body.schemas : [];
    if (schemas.length > 0) {
      const check = validateSchemaEntities(schemas);
      if (!check.valid) {
        return NextResponse.json(
          {
            ok: false,
            error: `Schema validation failed: ${check.errors.map((e) => e.message).join(" ")}`,
            validation: check,
          },
          { status: 400 }
        );
      }
    }

    const now = new Date().toISOString();
    const status = body.status || "draft";
    const record: PageRecord = {
      id: createEntityId("page"),
      slug: cleanSlug,
      parentId: body.parentId ?? null,
      title,
      pageType: body.pageType || "custom",
      status,
      sortOrder: body.sortOrder ?? existingPages.length + 10,
      content: body.content ?? {
        heroEyebrow: "Flexettle Corporate Real Estate",
        h1: title,
        intro: "",
        sections: [],
      },
      seo:
        body.seo ??
        createDefaultSeo(
          `${title} | Flexettle`,
          body.content?.intro || `${title} — Flexettle Gurugram`,
          cleanSlug
        ),
      schemas,
      customHead,
      customFooter,
      sitemapInclude: body.sitemapInclude ?? true,
      sitemapPriority: body.sitemapPriority ?? 0.8,
      sitemapChangeFreq: body.sitemapChangeFreq ?? "weekly",
      isDeletable: true,
      publishedAt: status === "published" ? now : null,
      createdBy: auth.username,
      updatedBy: auth.username,
      createdAt: now,
      updatedAt: now,
    };

    const saved = await upsertPage(record);
    await recordRevision({
      entityType: "page",
      entityId: saved.id,
      snapshot: saved,
      changeSummary: `Created page "${saved.title}" (${saved.slug})`,
      createdBy: auth.username,
      createdByRole: auth.role,
    });
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "page.create",
      entityType: "page",
      entityId: saved.id,
      details: { slug: saved.slug, status: saved.status },
    });
    revalidatePagePaths(saved.slug);

    return NextResponse.json({ ok: true, page: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to create page.",
      },
      { status: 500 }
    );
  }
}
