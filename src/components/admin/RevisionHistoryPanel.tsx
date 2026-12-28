"use client";

import { useCallback, useEffect, useState } from "react";
import type { RevisionEntityType, RevisionRecord } from "@/lib/cmsTypes";

interface RevisionHistoryPanelProps {
  entityType?: RevisionEntityType;
  entityId?: string;
  canRestore: boolean;
  onRestored?: () => void;
}

export function RevisionHistoryPanel({
  entityType,
  entityId,
  canRestore,
  onRestored,
}: RevisionHistoryPanelProps) {
  const [revisions, setRevisions] = useState<RevisionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<RevisionRecord | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (entityType) params.set("entityType", entityType);
    if (entityId) params.set("entityId", entityId);
    try {
      const res = await fetch(`/api/admin/revisions?${params.toString()}`, {
        cache: "no-store",
      });
      const json = (await res.json()) as { revisions?: RevisionRecord[] };
      setRevisions(json.revisions || []);
    } finally {
      setLoading(false);
    }
  }, [entityType, entityId]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleRestore = async (rev: RevisionRecord) => {
    setRestoringId(rev.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/revisions/${rev.id}/restore`, {
        method: "POST",
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Restore failed");
      }
      setMessage(
        `Restored version v${rev.versionNumber} (a safety snapshot of the previous state was saved automatically).`
      );
      await load();
      onRestored?.();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Restore failed.");
    } finally {
      setRestoringId(null);
    }
  };

  if (loading) {
    return (
      <p className="text-body-sm text-light-on-surface-variant">
        Loading revision history...
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {message && (
        <div className="px-4 py-2.5 rounded-md bg-light-primary-container text-light-on-primary-container font-body text-body-sm">
          {message}
        </div>
      )}

      {revisions.length === 0 ? (
        <p className="text-body-sm text-light-on-surface-variant">
          No revisions recorded yet. Every save automatically captures a versioned
          snapshot.
        </p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 flex flex-col gap-2">
            {revisions.map((rev) => (
              <div
                key={rev.id}
                className={`p-4 rounded-lg border bg-light-surface flex flex-wrap items-center justify-between gap-3 ${
                  selected?.id === rev.id
                    ? "border-light-primary"
                    : "border-light-outline-variant"
                }`}
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-mono text-label-sm">
                      v{rev.versionNumber}
                    </span>
                    <span className="font-mono text-label-sm uppercase text-light-on-surface-variant">
                      {rev.entityType}:{rev.entityId}
                    </span>
                  </div>
                  <span className="font-title text-body-sm text-light-on-surface">
                    {rev.changeSummary || "Saved snapshot"}
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant">
                    By {rev.createdBy || "system"} ({rev.createdByRole || "admin"}) ·{" "}
                    {new Date(rev.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelected(rev)}
                    className="px-3 py-1.5 rounded border border-light-outline-variant hover:border-light-primary font-label text-label-sm"
                  >
                    Inspect
                  </button>
                  {canRestore && (
                    <button
                      type="button"
                      disabled={restoringId === rev.id}
                      onClick={() => void handleRestore(rev)}
                      className="px-3 py-1.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-sm disabled:opacity-60"
                    >
                      {restoringId === rev.id ? "Restoring..." : "Restore"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-lg border border-light-outline-variant bg-light-surface p-4 sticky top-4">
              <h4 className="font-headline text-title-md text-light-on-surface mb-2">
                {selected
                  ? `Snapshot v${selected.versionNumber} (${selected.entityType})`
                  : "Select a revision to inspect snapshot"}
              </h4>
              {selected ? (
                <pre className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-[11px] overflow-auto max-h-[50vh]">
                  {JSON.stringify(selected.snapshot, null, 2)}
                </pre>
              ) : (
                <p className="text-body-sm text-light-on-surface-variant">
                  Click Inspect on any revision to review its fields before
                  restoring.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
