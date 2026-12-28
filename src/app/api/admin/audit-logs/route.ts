import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import { listAuditLogs } from "@/lib/db/repositories";

export async function GET(request: Request) {
  const auth = await requirePermission("users.manage");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const limit = Math.min(200, Math.max(10, Number(url.searchParams.get("limit")) || 100));
  const logs = await listAuditLogs(limit);
  return NextResponse.json({ ok: true, logs });
}
