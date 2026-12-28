import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import {
  deleteBackup,
  getBackupById,
  recordAuditLog,
} from "@/lib/db/repositories";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("backups.manage");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const backup = await getBackupById(id);
  if (!backup || !backup.payload) {
    return NextResponse.json(
      { ok: false, error: "Backup not found." },
      { status: 404 }
    );
  }

  const url = new URL(request.url);
  if (url.searchParams.get("download") === "1") {
    const stamp = backup.createdAt.slice(0, 16).replace(/[:T]/g, "-");
    return new NextResponse(JSON.stringify(backup.payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="flexettle-backup-${stamp}.json"`,
      },
    });
  }

  return NextResponse.json({ ok: true, backup });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("backups.manage");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const ok = await deleteBackup(id);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "Backup not found." },
      { status: 404 }
    );
  }

  await recordAuditLog({
    userId: auth.user.id,
    username: auth.username,
    role: auth.role,
    action: "backup.delete",
    entityType: "backup",
    entityId: id,
  });

  return NextResponse.json({ ok: true, deletedId: id });
}
