import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import {
  createBackupRecord,
  listBackups,
  recordAuditLog,
} from "@/lib/db/repositories";

export async function GET() {
  const auth = await requirePermission("backups.manage");
  if (!auth.ok) return auth.response;

  const backups = await listBackups(false);
  return NextResponse.json({ ok: true, backups });
}

export async function POST(request: Request) {
  const auth = await requirePermission("backups.manage");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as { label?: string };
    const created = await createBackupRecord({
      label:
        body.label?.trim() ||
        `Manual Backup (${new Date().toISOString().slice(0, 16).replace("T", " ")})`,
      backupType: "manual",
      createdBy: auth.username,
    });

    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "backup.create",
      entityType: "backup",
      entityId: created.id,
      details: { sizeBytes: created.sizeBytes },
    });

    const { payload: _omit, ...meta } = created;
    void _omit;
    return NextResponse.json({ ok: true, backup: meta }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to create backup.",
      },
      { status: 500 }
    );
  }
}
