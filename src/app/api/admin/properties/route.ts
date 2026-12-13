import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminAuth";
import { getLiveProperties, upsertLiveProperty } from "@/lib/cmsStore";
import { slugify } from "@/lib/cmsTypes";
import type { PropertyItem } from "@/data/flexettle";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const properties = await getLiveProperties();
  return NextResponse.json({ ok: true, properties });
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as PropertyItem;
    const cleanName = (body.name || "").trim();
    const cleanSlug = slugify(body.slug || cleanName);

    if (!cleanName || !cleanSlug) {
      return NextResponse.json(
        { ok: false, error: "Property name and URL slug are required." },
        { status: 400 }
      );
    }

    const existing = await getLiveProperties();
    if (existing.some((p) => p.slug === cleanSlug)) {
      return NextResponse.json(
        {
          ok: false,
          error: `A property with slug "${cleanSlug}" already exists. Choose a unique slug.`,
        },
        { status: 409 }
      );
    }

    const saved = await upsertLiveProperty({
      ...body,
      name: cleanName,
      slug: cleanSlug,
    });

    return NextResponse.json({ ok: true, property: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to create property.",
      },
      { status: 500 }
    );
  }
}
