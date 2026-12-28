import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import { revalidateAllPublicPaths } from "@/lib/cmsStore";
import {
  getBackupById,
  recordAuditLog,
  restoreBackupPayload,
  validateBackupPayload,
} from "@/lib/db/repositories";

export async function POST(request: Request) {
  const auth = await requirePermission("backups.manage");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      backupId?: string;
      payload?: unknown;
      confirmText?: string;
    };

    if (body.confirmText !== "RESTORE") {
      return NextResponse.json(
        {
          ok: false,
          error: 'Confirmation required. Please type "RESTORE" to proceed.',
        },
        { status: 400 }
      );
    }

    let payloadToRestore: unknown = body.payload;
    if (body.backupId) {
      const saved = await getBackupById(body.backupId);
      if (!saved || !saved.payload) {
        return NextResponse.json(
          { ok: false, error: "Saved backup not found." },
          { status: 404 }
        );
      }
      payloadToRestore = saved.payload;
    }

    if (!validateBackupPayload(payloadToRestore)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Invalid backup JSON structure. Expected version 1.0 Flexettle backup format.",
        },
        { status: 400 }
      );
    }

    const { safetyBackupId } = await restoreBackupPayload(
      payloadToRestore,
      auth.username
    );

    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "backup.restore",
      entityType: "backup",
      entityId: body.backupId || "uploaded-json",
      details: { safetyBackupId },
    });
    revalidateAllPublicPaths();

    return NextResponse.json({
      ok: true,
      safetyBackupId,
      message: "Backup restored cleanly. A pre-restore safety snapshot was automatically saved.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Backup restore failed.",
      },
      { status: 500 }
    );
  }
}
