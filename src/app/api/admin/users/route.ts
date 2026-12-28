import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import type { UserRole } from "@/lib/cmsTypes";
import { hashPassword } from "@/lib/db/password";
import {
  createUser,
  listUsers,
  recordAuditLog,
} from "@/lib/db/repositories";

const VALID_ROLES = new Set<UserRole>(["admin", "seo_manager", "editor"]);

export async function GET() {
  const auth = await requirePermission("users.manage");
  if (!auth.ok) return auth.response;

  const users = await listUsers();
  return NextResponse.json({ ok: true, users });
}

export async function POST(request: Request) {
  const auth = await requirePermission("users.manage");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      username?: string;
      email?: string;
      fullName?: string;
      password?: string;
      role?: UserRole;
      isActive?: boolean;
    };

    const username = (body.username || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const fullName = (body.fullName || username).trim();
    const password = body.password || "";
    const role = body.role;

    if (!username || username.length < 3) {
      return NextResponse.json(
        { ok: false, error: "Username must be at least 3 characters." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Valid email address is required." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { ok: false, error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }
    if (!role || !VALID_ROLES.has(role)) {
      return NextResponse.json(
        { ok: false, error: "Role must be admin, seo_manager, or editor." },
        { status: 400 }
      );
    }

    const created = await createUser({
      username,
      email,
      fullName,
      passwordHash: hashPassword(password),
      role,
      isActive: body.isActive ?? true,
    });

    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "user.create",
      entityType: "user",
      entityId: created.id,
      details: { username: created.username, role: created.role },
    });

    return NextResponse.json({ ok: true, user: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to create user.",
      },
      { status: 409 }
    );
  }
}
