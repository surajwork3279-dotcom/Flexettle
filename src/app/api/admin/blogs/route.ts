import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminAuth";
import { getLiveBlogs, upsertLiveBlog } from "@/lib/cmsStore";
import { slugify, type BlogPost } from "@/lib/cmsTypes";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const blogs = await getLiveBlogs({ includeDrafts: true });
  return NextResponse.json({ ok: true, blogs });
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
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

    const existing = await getLiveBlogs({ includeDrafts: true });
    if (existing.some((b) => b.slug === cleanSlug)) {
      return NextResponse.json(
        {
          ok: false,
          error: `A blog post with slug "${cleanSlug}" already exists.`,
        },
        { status: 409 }
      );
    }

    const saved = await upsertLiveBlog({
      ...body,
      title: cleanTitle,
      slug: cleanSlug,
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
