import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminAuth";
import {
  deleteLiveBlog,
  getLiveBlogBySlug,
  getLiveBlogs,
  upsertLiveBlog,
} from "@/lib/cmsStore";
import { slugify, type BlogPost } from "@/lib/cmsTypes";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireAdminSession();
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

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  try {
    const { slug: previousSlug } = await context.params;
    const body = (await request.json()) as BlogPost;
    const cleanTitle = (body.title || "").trim();
    const cleanSlug = slugify(body.slug || previousSlug || cleanTitle);

    if (!cleanTitle || !cleanSlug) {
      return NextResponse.json(
        { ok: false, error: "Blog title and URL slug are required." },
        { status: 400 }
      );
    }

    if (cleanSlug !== previousSlug) {
      const existing = await getLiveBlogs({ includeDrafts: true });
      if (existing.some((b) => b.slug === cleanSlug)) {
        return NextResponse.json(
          {
            ok: false,
            error: `Another blog post already uses slug "${cleanSlug}".`,
          },
          { status: 409 }
        );
      }
    }

    const saved = await upsertLiveBlog(
      { ...body, title: cleanTitle, slug: cleanSlug },
      previousSlug
    );
    return NextResponse.json({ ok: true, blog: saved });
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
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  try {
    const { slug } = await context.params;
    const removed = await deleteLiveBlog(slug);
    if (!removed) {
      return NextResponse.json(
        { ok: false, error: "Blog post not found." },
        { status: 404 }
      );
    }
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
