"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { BackupRecord, PermissionCapability } from "@/lib/cmsTypes";
import { RevisionHistoryPanel } from "./RevisionHistoryPanel";

export function AdminBackupsRevisions({
  capabilities,
}: {
  capabilities: Set<PermissionCapability>;
}) {
  const canBackup = capabilities.has("backups.manage");
  const canRestoreRev =
    capabilities.has("revisions.restore_all") ||
    capabilities.has("revisions.restore_content") ||
    capabilities.has("revisions.restore_seo");

  const [tab, setTab] = useState<"revisions" | "backups">(
    canBackup ? "backups" : "revisions"
  );
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [label, setLabel] = useState("");
  const [creating, setCreating] = useState(false);
  const [restoreModal, setRestoreModal] = useState<{
    backupId?: string;
    payload?: unknown;
    label: string;
    confirmText: string;
  } | null>(null);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const fileRef = useRef<HTMLInputElement | null>(null);

  const loadBackups = useCallback(async () => {
    if (!canBackup) return;
    const res = await fetch("/api/admin/backups", { cache: "no-store" });
    if (res.ok) {
      const j = (await res.json()) as { backups?: BackupRecord[] };
      setBackups(j.backups || []);
    }
  }, [canBackup]);

  useEffect(() => {
    void loadBackups();
  }, [loadBackups]);

  const createBackup = async () => {
    setCreating(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label }),
      });
      const j = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !j.ok) throw new Error(j.error || "Backup failed.");
      setLabel("");
      await loadBackups();
      setMsg({ type: "ok", text: "Full CMS backup created cleanly." });
    } catch (e) {
      setMsg({
        type: "err",
        text: e instanceof Error ? e.message : "Backup failed.",
      });
    } finally {
      setCreating(false);
    }
  };

  const executeRestore = async () => {
    if (!restoreModal) return;
    setMsg(null);
    const res = await fetch("/api/admin/backups/restore", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        backupId: restoreModal.backupId,
        payload: restoreModal.payload,
        confirmText: restoreModal.confirmText,
      }),
    });
    const j = (await res.json()) as {
      ok?: boolean;
      message?: string;
      error?: string;
    };
    if (!res.ok || !j.ok) {
      setMsg({ type: "err", text: j.error || "Restore failed." });
      return;
    }
    setRestoreModal(null);
    await loadBackups();
    setMsg({
      type: "ok",
      text: j.message || "Restored cleanly with automatic safety backup.",
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Backup &amp; Revision History
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Inspect &amp; restore versioned entity revisions or capture/restore
          full transactional CMS JSON backups.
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
        {canBackup && (
          <button
            type="button"
            onClick={() => setTab("backups")}
            className={`px-4 py-2.5 font-label text-label-md border-b-2 ${
              tab === "backups"
                ? "border-light-primary text-light-primary"
                : "border-transparent text-light-on-surface-variant"
            }`}
          >
            Full Site Backups ({backups.length})
          </button>
        )}
        <button
          type="button"
          onClick={() => setTab("revisions")}
          className={`px-4 py-2.5 font-label text-label-md border-b-2 ${
            tab === "revisions"
              ? "border-light-primary text-light-primary"
              : "border-transparent text-light-on-surface-variant"
          }`}
        >
          Entity Revision History
        </button>
      </div>

      {tab === "backups" && canBackup && (
        <div className="flex flex-col gap-4">
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Backup label (e.g. Pre-campaign release)"
              className="flex-1 min-w-[220px] px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
            <button
              type="button"
              disabled={creating}
              onClick={() => void createBackup()}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-50"
            >
              {creating ? "Creating..." : "Create Full Backup"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const text = await file.text();
                  const parsed = JSON.parse(text);
                  setRestoreModal({
                    payload: parsed,
                    label: file.name,
                    confirmText: "",
                  });
                } catch {
                  setMsg({ type: "err", text: "Uploaded file is not valid JSON." });
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-4 py-2 rounded border border-light-primary text-light-primary font-label text-label-md"
            >
              Restore from .json File
            </button>
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="py-3 px-4">Backup</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {backups.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 px-4 text-center text-body-sm text-light-on-surface-variant"
                    >
                      No backups created yet. Click &ldquo;Create Full Backup&rdquo;
                      above.
                    </td>
                  </tr>
                ) : (
                  backups.map((b) => (
                    <tr
                      key={b.id}
                      className="border-b last:border-b-0 border-light-outline-variant"
                    >
                      <td className="py-3 px-4 font-title text-body-sm">
                        {b.label}
                      </td>
                      <td className="py-3 px-4 font-mono text-label-sm">
                        {b.backupType}
                      </td>
                      <td className="py-3 px-4 font-mono text-label-sm tabular-nums">
                        {Math.max(1, Math.round(b.sizeBytes / 1024))} KB
                      </td>
                      <td className="py-3 px-4 text-[12px] text-light-on-surface-variant">
                        {new Date(b.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex gap-1.5">
                          <a
                            href={`/api/admin/backups/${b.id}?download=1`}
                            className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-sm"
                          >
                            Download JSON
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              setRestoreModal({
                                backupId: b.id,
                                label: b.label,
                                confirmText: "",
                              })
                            }
                            className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                          >
                            Restore
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Delete backup "${b.label}"?`))
                                return;
                              await fetch(`/api/admin/backups/${b.id}`, {
                                method: "DELETE",
                              });
                              await loadBackups();
                            }}
                            className="px-2.5 py-1 rounded border border-light-error/30 text-light-error font-label text-label-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "revisions" && (
        <RevisionHistoryPanel canRestore={canRestoreRev} />
      )}

      {/* Transactional Restore Confirmation Modal */}
      {restoreModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-lg w-full p-6 flex flex-col gap-4 shadow-ambient">
            <h3 className="font-headline text-title-lg text-light-error">
              Restore Full Site Backup?
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Restoring <strong>{restoreModal.label}</strong> will replace all
              pages, properties, blogs, redirects, media metadata, and settings
              inside a single transaction. A <code>pre_restore</code> safety
              snapshot is taken automatically first. Type{" "}
              <code>RESTORE</code> to proceed:
            </p>
            <input
              type="text"
              value={restoreModal.confirmText}
              onChange={(e) =>
                setRestoreModal({ ...restoreModal, confirmText: e.target.value })
              }
              placeholder="Type RESTORE"
              className="px-3 py-2 rounded border border-light-outline-variant font-mono text-body-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRestoreModal(null)}
                className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={restoreModal.confirmText !== "RESTORE"}
                onClick={() => void executeRestore()}
                className="px-4 py-2 rounded bg-light-error text-light-on-error font-label text-label-sm disabled:opacity-40"
              >
                Execute Restore
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
