import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import type { RevisionEntityType } from "@/lib/cmsTypes";
import { listRevisions } from "@/lib/db/repositories";

export async function GET(request: Request) {
  const auth = await requirePermission("revisions.read");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const entityType = url.searchParams.get("entityType") as RevisionEntityType | null;
  const entityId = url.searchParams.get("entityId") || undefined;
  const limit = Math.min(200, Math.max(10, Number(url.searchParams.get("limit")) || 80));

  const revisions = await listRevisions({
    entityType: entityType || undefined,
    entityId,
    limit,
  });
  return NextResponse.json({ ok: true, revisions });
}
