import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import { listNotFoundLogs } from "@/lib/db/repositories";

export async function GET() {
  const auth = await requirePermission("technical_seo.read");
  if (!auth.ok) return auth.response;

  const logs = await listNotFoundLogs();
  return NextResponse.json({ ok: true, logs });
}
