"use client";

import { useCallback, useEffect, useState } from "react";
import type { AuditLogRecord, CmsUser, UserRole } from "@/lib/cmsTypes";

const MATRIX_ROWS: [string, string, string, string][] = [
  ["Pages (Create / Edit / Publish)", "Full", "SEO/Meta only", "Full"],
  ["Delete Pages", "Yes (Safeguarded)", "No (403)", "No (403)"],
  ["Page Builder (Sections)", "Full", "Read-only", "Full"],
  ["On-Page SEO (Canonical/Robots)", "Full", "Full", "ALT & Basic Meta"],
  ["Custom Head / Footer Code", "Full (Validated)", "Admin-gated", "No (403)"],
  ["Schema (JSON-LD Editor)", "Full", "Full", "Read-only (403)"],
  ["Technical SEO (Robots/Redirects/404)", "Full", "Full", "No (403)"],
  ["Blogs (Create/Schedule/Publish)", "Full", "Full + SEO", "Full"],
  ["Media Library", "Full + Force Delete", "Upload & ALT", "Upload & ALT"],
  ["Tracking & Integrations", "Full + Custom Scripts", "Approved IDs", "No (403)"],
  ["Website Settings (Global/Nav)", "Full", "Read-only", "Testimonials/FAQs"],
  ["Users & Full Site Backups", "Full", "No (403)", "No (403)"],
];

export function AdminUsersManager() {
  const [users, setUsers] = useState<CmsUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [subTab, setSubTab] = useState<"users" | "matrix" | "audit">("users");

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("editor");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const load = useCallback(async () => {
    const [uRes, aRes] = await Promise.all([
      fetch("/api/admin/users", { cache: "no-store" }),
      fetch("/api/admin/audit-logs?limit=80", { cache: "no-store" }),
    ]);
    if (uRes.ok) {
      const j = (await uRes.json()) as { users?: CmsUser[] };
      setUsers(j.users || []);
    }
    if (aRes.ok) {
      const j = (await aRes.json()) as { logs?: AuditLogRecord[] };
      setAuditLogs(j.logs || []);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async () => {
    setMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, fullName, password, role }),
    });
    const j = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !j.ok) {
      setMsg({ type: "err", text: j.error || "Could not create user." });
      return;
    }
    setUsername("");
    setEmail("");
    setFullName("");
    setPassword("");
    await load();
    setMsg({ type: "ok", text: "Created CMS user account." });
  };

  const patchUser = async (id: string, patch: Record<string, unknown>) => {
    setMsg(null);
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const j = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !j.ok) {
      setMsg({ type: "err", text: j.error || "Update failed." });
      return;
    }
    await load();
    setMsg({ type: "ok", text: "User updated." });
  };

  const removeUser = async (u: CmsUser) => {
    if (!window.confirm(`Delete user "${u.username}"?`)) return;
    setMsg(null);
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    const j = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !j.ok) {
      setMsg({ type: "err", text: j.error || "Delete failed." });
      return;
    }
    await load();
    setMsg({ type: "ok", text: `Deleted user "${u.username}".` });
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Users, Roles &amp; Audit Log
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Server-enforced Role-Based Access Control (Admin, SEO Manager, Editor)
          with scrypt password hashing and full activity audit trail.
        </p>
      </div>

      {msg && (
        <div
          className={`px-4 py-2.5 rounded-md text-body-sm ${
            msg.type === "ok"
              ? "bg-light-primary-container text-light-on-primary-container"
              : "bg-light-error-container text-light-on-error-container"
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="flex gap-1 border-b border-light-outline-variant">
        {(
          [
            ["users", `Users (${users.length})`],
            ["matrix", "Role Permission Matrix"],
            ["audit", `Audit Log (${auditLogs.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`px-4 py-2.5 font-label text-label-md border-b-2 ${
              subTab === id
                ? "border-light-primary text-light-primary"
                : "border-transparent text-light-on-surface-variant"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === "users" && (
        <div className="flex flex-col gap-5">
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username *"
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email *"
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name"
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (6+ chars) *"
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            >
              <option value="admin">Admin</option>
              <option value="seo_manager">SEO Manager</option>
              <option value="editor">Editor</option>
            </select>
            <button
              type="button"
              onClick={() => void handleCreate()}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Add User
            </button>
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Last Login</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b last:border-b-0 border-light-outline-variant"
                  >
                    <td className="py-3 px-4">
                      <div className="font-title text-body-sm">{u.fullName}</div>
                      <div className="text-[12px] text-light-on-surface-variant">
                        @{u.username} · {u.email}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          void patchUser(u.id, { role: e.target.value })
                        }
                        className="px-2.5 py-1 rounded border border-light-outline-variant text-body-sm"
                      >
                        <option value="admin">Admin</option>
                        <option value="seo_manager">SEO Manager</option>
                        <option value="editor">Editor</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          void patchUser(u.id, { isActive: !u.isActive })
                        }
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                          u.isActive
                            ? "bg-light-primary-container text-light-on-primary-container"
                            : "bg-light-surface-container text-light-on-surface-variant"
                        }`}
                      >
                        {u.isActive ? "Active" : "Deactivated"}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-[12px] text-light-on-surface-variant">
                      {u.lastLoginAt
                        ? new Date(u.lastLoginAt).toLocaleString()
                        : "Never"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const np = window.prompt(
                              `Enter new password for ${u.username} (min 6 chars):`
                            );
                            if (np) void patchUser(u.id, { newPassword: np });
                          }}
                          className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-sm"
                        >
                          Reset Password
                        </button>
                        <button
                          type="button"
                          onClick={() => void removeUser(u)}
                          className="px-2.5 py-1 rounded border border-light-error/30 text-light-error font-label text-label-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "matrix" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                <th className="py-3 px-4">Capability</th>
                <th className="py-3 px-4">Admin</th>
                <th className="py-3 px-4">SEO Manager</th>
                <th className="py-3 px-4">Editor</th>
              </tr>
            </thead>
            <tbody>
              {MATRIX_ROWS.map(([cap, a, s, e]) => (
                <tr
                  key={cap}
                  className="border-b last:border-b-0 border-light-outline-variant text-body-sm"
                >
                  <td className="py-2.5 px-4 font-title">{cap}</td>
                  <td className="py-2.5 px-4 text-light-primary font-medium">
                    {a}
                  </td>
                  <td className="py-2.5 px-4">{s}</td>
                  <td className="py-2.5 px-4">{e}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {subTab === "audit" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr
                  key={log.id}
                  className="border-b last:border-b-0 border-light-outline-variant text-body-sm"
                >
                  <td className="py-2.5 px-4 font-mono text-[11px] text-light-on-surface-variant">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4">
                    {log.username} ({log.role})
                  </td>
                  <td className="py-2.5 px-4 font-mono text-[12px] text-light-primary">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-[12px]">
                    {log.entityType}:{log.entityId}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
