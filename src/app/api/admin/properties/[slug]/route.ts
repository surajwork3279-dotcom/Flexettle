import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminAuth";
import {
  deleteLiveProperty,
  getLiveProperties,
  getLivePropertyBySlug,
  upsertLiveProperty,
} from "@/lib/cmsStore";
import { slugify } from "@/lib/cmsTypes";
import type { PropertyItem } from "@/data/flexettle";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { slug } = await context.params;
  const property = await getLivePropertyBySlug(slug);
  if (!property) {
    return NextResponse.json(
      { ok: false, error: "Property not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, property });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  try {
    const { slug: previousSlug } = await context.params;
    const body = (await request.json()) as PropertyItem;
    const cleanName = (body.name || "").trim();
    const cleanSlug = slugify(body.slug || previousSlug || cleanName);

    if (!cleanName || !cleanSlug) {
      return NextResponse.json(
        { ok: false, error: "Property name and URL slug are required." },
        { status: 400 }
      );
    }

    if (cleanSlug !== previousSlug) {
      const existing = await getLiveProperties();
      if (existing.some((p) => p.slug === cleanSlug)) {
        return NextResponse.json(
          {
            ok: false,
            error: `Another property already uses slug "${cleanSlug}".`,
          },
          { status: 409 }
        );
      }
    }

    const saved = await upsertLiveProperty(
      { ...body, name: cleanName, slug: cleanSlug },
      previousSlug
    );
    return NextResponse.json({ ok: true, property: saved });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to save property.",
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
    const removed = await deleteLiveProperty(slug);
    if (!removed) {
      return NextResponse.json(
        { ok: false, error: "Property not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, deletedSlug: slug });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to delete property.",
      },
      { status: 500 }
    );
  }
}
