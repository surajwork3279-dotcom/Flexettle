import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import type { SchemaEntity } from "@/lib/cmsTypes";
import { validateSchemaEntities } from "@/lib/seo/schema-validator";

export async function POST(request: Request) {
  const auth = await requirePermission("schema.read");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as { schemas?: SchemaEntity[] };
    const schemas = Array.isArray(body.schemas) ? body.schemas : [];
    const result = validateSchemaEntities(schemas);
    return NextResponse.json({ ok: true, validation: result });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
