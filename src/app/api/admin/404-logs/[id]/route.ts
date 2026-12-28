import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import type { NotFoundStatus } from "@/lib/cmsTypes";
import { deleteNotFoundLog, updateNotFoundLog } from "@/lib/db/repositories";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("technical_seo.write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = (await request.json()) as { status?: NotFoundStatus };
  if (
    body.status !== "open" &&
    body.status !== "ignored" &&
    body.status !== "redirected"
  ) {
    return NextResponse.json(
      { ok: false, error: "Invalid status value." },
      { status: 400 }
    );
  }
  const updated = await updateNotFoundLog(id, { status: body.status });
  if (!updated) {
    return NextResponse.json(
      { ok: false, error: "404 log entry not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, log: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("technical_seo.write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const ok = await deleteNotFoundLog(id);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "404 log entry not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, deletedId: id });
}
