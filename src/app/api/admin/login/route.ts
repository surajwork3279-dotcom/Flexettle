import { NextResponse } from "next/server";
import {
  authenticateUser,
  getCapabilitiesForRole,
  setSessionCookie,
} from "@/lib/adminAuth";
import { recordAuditLog } from "@/lib/db/repositories";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: unknown;
      password?: unknown;
    };
    const username = typeof body.username === "string" ? body.username : "";
    const password = typeof body.password === "string" ? body.password : "";

    const result = await authenticateUser(username, password);
    if (!result) {
      return NextResponse.json(
        { ok: false, error: "Invalid username or password." },
        { status: 401 }
      );
    }

    await recordAuditLog({
      userId: result.user.id,
      username: result.user.username,
      role: result.user.role,
      action: "login",
      entityType: "session",
      entityId: result.user.id,
    });

    const response = NextResponse.json({
      ok: true,
      username: result.user.username,
      user: result.user,
      capabilities: getCapabilitiesForRole(result.user.role),
    });
    setSessionCookie(response, result.rawToken, request);
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid login request." },
      { status: 400 }
    );
  }
}
