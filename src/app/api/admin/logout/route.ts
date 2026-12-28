import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  getAdminSession,
  logoutCurrentSession,
} from "@/lib/adminAuth";
import { recordAuditLog } from "@/lib/db/repositories";

export async function POST(request: Request) {
  const session = await getAdminSession();
  await logoutCurrentSession();
  if (session) {
    await recordAuditLog({
      userId: session.user.id,
      username: session.username,
      role: session.role,
      action: "logout",
      entityType: "session",
      entityId: session.user.id,
    });
  }
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response, request);
  return response;
}
