import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import { getLiveProperties, upsertLiveProperty } from "@/lib/cmsStore";
import { slugify } from "@/lib/cmsTypes";
import { recordAuditLog, recordRevision } from "@/lib/db/repositories";
import type { PropertyItem } from "@/data/flexettle";

export async function GET() {
  const auth = await requirePermission("properties.read");
  if (!auth.ok) return auth.response;

  const properties = await getLiveProperties();
  return NextResponse.json({ ok: true, properties });
}

export async function POST(request: Request) {
  const auth = await requirePermission("properties.write_content");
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

    const saved = await upsertLiveProperty(
      { ...body, name: cleanName, slug: cleanSlug },
      undefined,
      { username: auth.username, role: auth.role }
    );

    await recordRevision({
      entityType: "property",
      entityId: saved.slug,
      snapshot: saved,
      changeSummary: `Created property "${saved.name}"`,
      createdBy: auth.username,
      createdByRole: auth.role,
    });
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "property.create",
      entityType: "property",
      entityId: saved.slug,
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
