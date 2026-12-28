import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import {
  deleteLiveProperty,
  getLiveProperties,
  getLivePropertyBySlug,
  upsertLiveProperty,
} from "@/lib/cmsStore";
import { slugify } from "@/lib/cmsTypes";
import { recordAuditLog, recordRevision } from "@/lib/db/repositories";
import type { PropertyItem } from "@/data/flexettle";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requirePermission("properties.read");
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
  const auth = await requirePermission("properties.write_content");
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
      previousSlug,
      { username: auth.username, role: auth.role }
    );

    await recordRevision({
      entityType: "property",
      entityId: saved.slug,
      snapshot: saved,
      changeSummary: `Updated property "${saved.name}"`,
      createdBy: auth.username,
      createdByRole: auth.role,
    });
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "property.update",
      entityType: "property",
      entityId: saved.slug,
    });

    return NextResponse.json({ ok: true, property: saved });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to save property.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requirePermission("pages.delete");
  if (!auth.ok) return auth.response;

  try {
    const { slug } = await context.params;
    const existing = await getLivePropertyBySlug(slug);
    const removed = await deleteLiveProperty(slug);
    if (!removed) {
      return NextResponse.json(
        { ok: false, error: "Property not found." },
        { status: 404 }
      );
    }
    if (existing) {
      await recordRevision({
        entityType: "property",
        entityId: slug,
        snapshot: existing,
        changeSummary: `Deleted property "${existing.name}"`,
        createdBy: auth.username,
        createdByRole: auth.role,
      });
    }
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "property.delete",
      entityType: "property",
      entityId: slug,
    });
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
