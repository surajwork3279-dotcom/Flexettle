import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import type { UserRole } from "@/lib/cmsTypes";
import { hashPassword } from "@/lib/db/password";
import {
  countActiveAdmins,
  deleteUser,
  findUserById,
  recordAuditLog,
  updateUser,
} from "@/lib/db/repositories";

const VALID_ROLES = new Set<UserRole>(["admin", "seo_manager", "editor"]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("users.manage");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const target = await findUserById(id);
    if (!target) {
      return NextResponse.json(
        { ok: false, error: "User not found." },
        { status: 404 }
      );
    }

    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      role?: UserRole;
      isActive?: boolean;
      newPassword?: string;
    };

    if (body.role !== undefined && !VALID_ROLES.has(body.role)) {
      return NextResponse.json(
        { ok: false, error: "Invalid role." },
        { status: 400 }
      );
    }

    // Safeguard: never demote or deactivate the last active Admin
    const isRemovingAdminStatus =
      target.role === "admin" &&
      target.isActive &&
      ((body.role !== undefined && body.role !== "admin") ||
        body.isActive === false);

    if (isRemovingAdminStatus) {
      const adminCount = await countActiveAdmins();
      if (adminCount <= 1) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Cannot demote or deactivate the last active Admin account.",
          },
          { status: 400 }
        );
      }
    }

    if (body.newPassword && body.newPassword.length < 6) {
      return NextResponse.json(
        { ok: false, error: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const updated = await updateUser(id, {
      fullName: body.fullName,
      email: body.email,
      role: body.role,
      isActive: body.isActive,
      passwordHash: body.newPassword ? hashPassword(body.newPassword) : undefined,
    });

    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "user.update",
      entityType: "user",
      entityId: id,
      details: {
        role: updated?.role,
        isActive: updated?.isActive,
        passwordReset: Boolean(body.newPassword),
      },
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to update user.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("users.manage");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const target = await findUserById(id);
  if (!target) {
    return NextResponse.json(
      { ok: false, error: "User not found." },
      { status: 404 }
    );
  }

  if (target.role === "admin" && target.isActive) {
    const adminCount = await countActiveAdmins();
    if (adminCount <= 1) {
      return NextResponse.json(
        { ok: false, error: "Cannot delete the last active Admin account." },
        { status: 400 }
      );
    }
  }

  await deleteUser(id);
  await recordAuditLog({
    userId: auth.user.id,
    username: auth.username,
    role: auth.role,
    action: "user.delete",
    entityType: "user",
    entityId: id,
    details: { username: target.username },
  });

  return NextResponse.json({ ok: true, deletedId: id });
}
