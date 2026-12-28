import { NextResponse } from "next/server";
import { hasPermission, requirePermission } from "@/lib/adminAuth";
import { getLiveBlogs, upsertLiveBlog } from "@/lib/cmsStore";
import { createDefaultSeo, slugify, type BlogPost } from "@/lib/cmsTypes";
import {
  listPages,
  recordAuditLog,
  recordRevision,
} from "@/lib/db/repositories";
import { validateSchemaEntities } from "@/lib/seo/schema-validator";

export async function GET() {
  const auth = await requirePermission("blogs.read");
  if (!auth.ok) return auth.response;

  const blogs = await getLiveBlogs({ includeDrafts: true });
  return NextResponse.json({ ok: true, blogs });
}

export async function POST(request: Request) {
  const auth = await requirePermission("blogs.write");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as BlogPost;
    const cleanTitle = (body.title || "").trim();
    const cleanSlug = slugify(body.slug || cleanTitle);

    if (!cleanTitle || !cleanSlug) {
      return NextResponse.json(
        { ok: false, error: "Blog title and URL slug are required." },
        { status: 400 }
      );
    }

    const [existingBlogs, existingPages] = await Promise.all([
      getLiveBlogs({ includeDrafts: true }),
      listPages(),
    ]);
    if (existingBlogs.some((b) => b.slug === cleanSlug)) {
      return NextResponse.json(
        {
          ok: false,
          error: `A blog post with slug "${cleanSlug}" already exists.`,
        },
        { status: 409 }
      );
    }
    if (existingPages.some((p) => p.slug === `/blogs/${cleanSlug}`)) {
      return NextResponse.json(
        {
          ok: false,
          error: `A page already uses "/blogs/${cleanSlug}".`,
        },
        { status: 409 }
      );
    }

    if (body.schemas && body.schemas.length > 0) {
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

    const seo =
      body.seo ??
      createDefaultSeo(
        body.metaTitle || `${cleanTitle} | Flexettle`,
        body.metaDescription || body.excerpt || cleanTitle,
        `/blogs/${cleanSlug}`,
        "article",
        body.coverImage || "/images/hero-cyber-city.webp"
      );

    const saved = await upsertLiveBlog({
      ...body,
      title: cleanTitle,
      slug: cleanSlug,
      seo,
      updatedAt: body.updatedAt || new Date().toISOString(),
    });

    await recordRevision({
      entityType: "blog",
      entityId: saved.slug,
      snapshot: saved,
      changeSummary: `Created blog "${saved.title}" (${saved.status})`,
      createdBy: auth.username,
      createdByRole: auth.role,
    });
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "blog.create",
      entityType: "blog",
      entityId: saved.slug,
      details: { status: saved.status, scheduledAt: saved.scheduledAt ?? null },
    });

    return NextResponse.json({ ok: true, blog: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to create blog.",
      },
      { status: 500 }
    );
  }
}
