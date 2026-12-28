import { NextResponse } from "next/server";
import { hasPermission, requirePermission } from "@/lib/adminAuth";
import {
  deleteLiveBlog,
  getLiveBlogBySlug,
  getLiveBlogs,
  upsertLiveBlog,
} from "@/lib/cmsStore";
import { slugify, type BlogPost } from "@/lib/cmsTypes";
import { createEntityId } from "@/lib/db/password";
import {
  listRedirects,
  recordAuditLog,
  recordRevision,
  upsertRedirect,
} from "@/lib/db/repositories";
import { validateCandidateRedirect } from "@/lib/seo/redirect-analyzer";
import { validateSchemaEntities } from "@/lib/seo/schema-validator";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requirePermission("blogs.read");
  if (!auth.ok) return auth.response;

  const { slug } = await context.params;
  const blog = await getLiveBlogBySlug(slug, { includeDrafts: true });
  if (!blog) {
    return NextResponse.json(
      { ok: false, error: "Blog post not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, blog });
}

interface UpdateBlogBody extends BlogPost {
  createSlugRedirect?: boolean;
  redirectStatusCode?: 301 | 302;
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requirePermission("blogs.write");
  if (!auth.ok) return auth.response;

  try {
    const { slug: previousSlug } = await context.params;
    const existing = await getLiveBlogBySlug(previousSlug, {
      includeDrafts: true,
    });
    const body = (await request.json()) as UpdateBlogBody;
    const cleanTitle = (body.title || "").trim();
    const cleanSlug = slugify(body.slug || previousSlug || cleanTitle);

    if (!cleanTitle || !cleanSlug) {
      return NextResponse.json(
        { ok: false, error: "Blog title and URL slug are required." },
        { status: 400 }
      );
    }

    if (cleanSlug !== previousSlug) {
      const all = await getLiveBlogs({ includeDrafts: true });
      if (all.some((b) => b.slug === cleanSlug)) {
        return NextResponse.json(
          {
            ok: false,
            error: `Another blog post already uses slug "${cleanSlug}".`,
          },
          { status: 409 }
        );
      }
    }

    if (
      body.schemas &&
      JSON.stringify(body.schemas) !== JSON.stringify(existing?.schemas ?? [])
    ) {
      if (!hasPermission(auth.role, "schema.write")) {
        return NextResponse.json(
          { ok: false, error: "Your role cannot modify custom blog Schema." },
          { status: 403 }
        );
      }
      const check = validateSchemaEntities(body.schemas);
      if (!check.valid) {
        return NextResponse.json(
          {
            ok: false,
            error: `Blog Schema invalid: ${check.errors.map((e) => e.message).join(" ")}`,
            validation: check,
          },
          { status: 400 }
        );
      }
    }

    const { createSlugRedirect, redirectStatusCode, ...postPayload } = body;
    const saved = await upsertLiveBlog(
      {
        ...postPayload,
        title: cleanTitle,
        slug: cleanSlug,
        updatedAt: postPayload.updatedAt || new Date().toISOString(),
      },
      previousSlug
    );

    let createdRedirect = null;
    if (
      cleanSlug !== previousSlug &&
      existing?.status === "published" &&
      createSlugRedirect
    ) {
      const allRedirects = await listRedirects();
      const sourcePath = `/blogs/${previousSlug}`;
      const targetUrl = `/blogs/${cleanSlug}`;
      const check = validateCandidateRedirect(
        { sourcePath, targetUrl, isActive: true },
        allRedirects
      );
      if (check.ok) {
        const now = new Date().toISOString();
        createdRedirect = await upsertRedirect({
          id: createEntityId("red"),
          sourcePath,
          targetUrl,
          statusCode: redirectStatusCode === 302 ? 302 : 301,
          isActive: true,
          hits: 0,
          notes: `Auto-created when blog slug changed ${previousSlug} → ${cleanSlug}`,
          createdBy: auth.username,
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    await recordRevision({
      entityType: "blog",
      entityId: saved.slug,
      snapshot: saved,
      changeSummary: `Updated blog "${saved.title}" (${saved.status})`,
      createdBy: auth.username,
      createdByRole: auth.role,
    });
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "blog.update",
      entityType: "blog",
      entityId: saved.slug,
      details: { status: saved.status, previousSlug },
    });

    return NextResponse.json({
      ok: true,
      blog: saved,
      redirect: createdRedirect,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to save blog post.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requirePermission("blogs.delete");
  if (!auth.ok) return auth.response;

  try {
    const { slug } = await context.params;
    const existing = await getLiveBlogBySlug(slug, { includeDrafts: true });
    const removed = await deleteLiveBlog(slug);
    if (!removed) {
      return NextResponse.json(
        { ok: false, error: "Blog post not found." },
        { status: 404 }
      );
    }
    if (existing) {
      await recordRevision({
        entityType: "blog",
        entityId: slug,
        snapshot: existing,
        changeSummary: `Deleted blog "${existing.title}"`,
        createdBy: auth.username,
        createdByRole: auth.role,
      });
    }
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "blog.delete",
      entityType: "blog",
      entityId: slug,
    });
    return NextResponse.json({ ok: true, deletedSlug: slug });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to delete blog post.",
      },
      { status: 500 }
    );
  }
}
