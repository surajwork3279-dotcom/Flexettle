import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import {
  createTaxonomy,
  deleteTaxonomy,
  listTaxonomies,
} from "@/lib/db/repositories";

export async function GET(request: Request) {
  const auth = await requirePermission("blogs.read");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const kind = url.searchParams.get("kind");
  const terms = await listTaxonomies(
    kind === "category" || kind === "tag" ? kind : undefined
  );
  return NextResponse.json({ ok: true, taxonomies: terms });
}

export async function POST(request: Request) {
  const auth = await requirePermission("blogs.write");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      kind?: "category" | "tag";
      name?: string;
      description?: string;
    };
    if (
      (body.kind !== "category" && body.kind !== "tag") ||
      !body.name?.trim()
    ) {
      return NextResponse.json(
        { ok: false, error: "Valid kind ('category' or 'tag') and name are required." },
        { status: 400 }
      );
    }
    const term = await createTaxonomy({
      kind: body.kind,
      name: body.name,
      description: body.description,
    });
    return NextResponse.json({ ok: true, taxonomy: term }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to create taxonomy.",
      },
      { status: 409 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requirePermission("blogs.write");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "Taxonomy id is required." },
      { status: 400 }
    );
  }
  const ok = await deleteTaxonomy(id);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "Taxonomy not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, deletedId: id });
}
