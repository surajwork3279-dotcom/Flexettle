import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { CmsUser, PermissionCapability, UserRole } from "@/lib/cmsTypes";
import {
  createSession,
  deleteSession,
  findSessionUser,
  findUserByUsernameOrEmail,
  updateUser,
} from "@/lib/db/repositories";
import { generateOpaqueToken, hashToken, verifyPassword } from "@/lib/db/password";

export const ADMIN_COOKIE_NAME = "flexettle_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

// Exact Role Permission Matrix (Server-Enforced)
export const ROLE_PERMISSIONS: Record<UserRole, Set<PermissionCapability>> = {
  admin: new Set<PermissionCapability>([
    "pages.read",
    "pages.write_content",
    "pages.publish",
    "pages.delete",
    "pages.builder",
    "properties.read",
    "properties.write_content",
    "seo.read",
    "seo.write_basic",
    "seo.write_advanced",
    "seo.custom_code",
    "schema.read",
    "schema.write",
    "technical_seo.read",
    "technical_seo.write",
    "blogs.read",
    "blogs.write",
    "blogs.publish",
    "blogs.delete",
    "media.read",
    "media.write",
    "media.force_delete",
    "tracking.read",
    "tracking.write_ids",
    "tracking.write_custom",
    "settings.read",
    "settings.write_global",
    "settings.write_content",
    "users.manage",
    "revisions.read",
    "revisions.restore_content",
    "revisions.restore_seo",
    "revisions.restore_all",
    "backups.manage",
  ]),
  seo_manager: new Set<PermissionCapability>([
    "pages.read",
    "properties.read",
    "seo.read",
    "seo.write_basic",
    "seo.write_advanced",
    "schema.read",
    "schema.write",
    "technical_seo.read",
    "technical_seo.write",
    "blogs.read",
    "blogs.write",
    "blogs.publish",
    "media.read",
    "media.write",
    "tracking.read",
    "tracking.write_ids",
    "settings.read",
    "revisions.read",
    "revisions.restore_seo",
  ]),
  editor: new Set<PermissionCapability>([
    "pages.read",
    "pages.write_content",
    "pages.publish",
    "pages.builder",
    "properties.read",
    "properties.write_content",
    "seo.read",
    "seo.write_basic",
    "schema.read",
    "blogs.read",
    "blogs.write",
    "blogs.publish",
    "media.read",
    "media.write",
    "settings.read",
    "settings.write_content",
    "revisions.read",
    "revisions.restore_content",
  ]),
};

export function hasPermission(
  role: UserRole,
  capability: PermissionCapability
): boolean {
  return ROLE_PERMISSIONS[role]?.has(capability) ?? false;
}

export function getCapabilitiesForRole(role: UserRole): PermissionCapability[] {
  return Array.from(ROLE_PERMISSIONS[role] ?? []);
}

export async function authenticateUser(
  identifier: string,
  password: string
): Promise<{ user: CmsUser; rawToken: string } | null> {
  const userRecord = await findUserByUsernameOrEmail(identifier);
  if (!userRecord || !userRecord.isActive) return null;
  if (!verifyPassword(password, userRecord.passwordHash)) return null;

  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  await createSession(tokenHash, userRecord.id, expiresAt);
  await updateUser(userRecord.id, { lastLoginAt: new Date().toISOString() }).catch(
    () => {}
  );

  const { passwordHash: _omit, ...publicUser } = userRecord;
  void _omit;
  return { user: publicUser, rawToken };
}

export async function getCurrentAdminUser(): Promise<CmsUser | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!rawToken) return null;
    return await findSessionUser(hashToken(rawToken));
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{
  username: string;
  role: UserRole;
  user: CmsUser;
} | null> {
  const user = await getCurrentAdminUser();
  if (!user) return null;
  return { username: user.username, role: user.role, user };
}

export async function logoutCurrentSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (rawToken) {
      await deleteSession(hashToken(rawToken));
    }
  } catch {
    // ignore
  }
}

export async function requireAdminSession(): Promise<
  { ok: true; username: string; role: UserRole; user: CmsUser } | { ok: false; response: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Unauthorized. Please sign in at /admin." },
        { status: 401 }
      ),
    };
  }
  return { ok: true, ...session };
}

export async function requireRole(
  allowedRoles: UserRole[]
): Promise<
  { ok: true; user: CmsUser; username: string; role: UserRole } | { ok: false; response: NextResponse }
> {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth;
  if (!allowedRoles.includes(auth.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          ok: false,
          error: `Forbidden. Role "${auth.role}" does not have permission for this action.`,
        },
        { status: 403 }
      ),
    };
  }
  return auth;
}

export async function requirePermission(
  capability: PermissionCapability
): Promise<
  { ok: true; user: CmsUser; username: string; role: UserRole } | { ok: false; response: NextResponse }
> {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth;
  if (!hasPermission(auth.role, capability)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          ok: false,
          error: `Forbidden. Role "${auth.role}" lacks required permission "${capability}".`,
        },
        { status: 403 }
      ),
    };
  }
  return auth;
}

export function setSessionCookie(
  response: NextResponse,
  rawToken: string,
  request?: Request
): void {
  const isHttps =
    request?.headers.get("x-forwarded-proto") === "https" ||
    request?.url.startsWith("https://") ||
    process.env.FORCE_SECURE_COOKIE === "true";

  response.cookies.set(ADMIN_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: Boolean(isHttps),
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export function clearSessionCookie(
  response: NextResponse,
  request?: Request
): void {
  const isHttps =
    request?.headers.get("x-forwarded-proto") === "https" ||
    request?.url.startsWith("https://") ||
    process.env.FORCE_SECURE_COOKIE === "true";

  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: Boolean(isHttps),
    path: "/",
    maxAge: 0,
  });
}
