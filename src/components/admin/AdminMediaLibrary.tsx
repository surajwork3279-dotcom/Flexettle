"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  MediaAsset,
  MediaUsageRef,
  PermissionCapability,
} from "@/lib/cmsTypes";

export function AdminMediaLibrary({
  capabilities,
}: {
  capabilities: Set<PermissionCapability>;
}) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "missing_alt" | "featured">("all");
  const [selected, setSelected] = useState<MediaAsset | null>(null);
  const [usage, setUsage] = useState<MediaUsageRef[]>([]);
  const [uploading, setUploading] = useState(false);
  const [renameInput, setRenameInput] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const replaceRef = useRef<HTMLInputElement | null>(null);

  const canWrite = capabilities.has("media.write");
  const canForceDelete = capabilities.has("media.force_delete");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      const j = (await res.json()) as { media?: MediaAsset[] };
      setAssets(j.media || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const inspectAsset = async (asset: MediaAsset) => {
    setSelected(asset);
    setRenameInput(asset.filename);
    setUsage([]);
    const res = await fetch(`/api/admin/media/${asset.id}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const j = (await res.json()) as { usage?: MediaUsageRef[] };
      setUsage(j.usage || []);
    }
  };

  const handleUpload = async (files: FileList) => {
    setUploading(true);
    setMsg(null);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/media", {
          method: "POST",
          body: fd,
        });
        const j = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !j.ok) throw new Error(j.error || "Upload failed");
      }
      await load();
      setMsg({ type: "ok", text: "Image(s) uploaded to persistent storage." });
    } catch (e) {
      setMsg({
        type: "err",
        text: e instanceof Error ? e.message : "Upload failed.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMeta = async () => {
    if (!selected) return;
    setMsg(null);
    const res = await fetch(`/api/admin/media/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: selected.title,
        altText: selected.altText,
        caption: selected.caption,
        isFeatured: selected.isFeatured,
        newFilename:
          renameInput.trim() !== selected.filename ? renameInput.trim() : undefined,
      }),
    });
    const j = (await res.json()) as {
      ok?: boolean;
      media?: MediaAsset;
      error?: string;
    };
    if (!res.ok || !j.ok || !j.media) {
      setMsg({ type: "err", text: j.error || "Could not update media." });
      return;
    }
    setSelected(j.media);
    setRenameInput(j.media.filename);
    await load();
    setMsg({ type: "ok", text: "Media metadata & references updated." });
  };

  const handleDelete = async (force = false) => {
    if (!selected) return;
    const res = await fetch(
      `/api/admin/media/${selected.id}${force ? "?force=1" : ""}`,
      { method: "DELETE" }
    );
    const j = (await res.json()) as {
      ok?: boolean;
      code?: string;
      error?: string;
      usage?: MediaUsageRef[];
    };
    if (res.status === 409 && j.code === "MEDIA_IN_USE") {
      setUsage(j.usage || []);
      if (
        canForceDelete &&
        window.confirm(`${j.error}\n\nProceed with Force Delete?`)
      ) {
        await handleDelete(true);
      } else {
        setMsg({ type: "err", text: j.error || "Image is currently in use." });
      }
      return;
    }
    if (!res.ok || !j.ok) {
      setMsg({ type: "err", text: j.error || "Delete failed." });
      return;
    }
    setSelected(null);
    await load();
    setMsg({ type: "ok", text: "Media asset deleted." });
  };

  const filtered = assets.filter((a) => {
    if (filter === "missing_alt" && a.altText.trim()) return false;
    if (filter === "featured" && !a.isFeatured) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      a.filename.toLowerCase().includes(q) ||
      a.title.toLowerCase().includes(q) ||
      a.altText.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Central Media Library ({assets.length})
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Upload to persistent volume (<code>/app/data/uploads</code>), edit
            ALT text, captions, rename safely, and track usage across the site.
          </p>
        </div>
        {canWrite && (
          <div>
            <input
              ref={uploadRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) void handleUpload(e.target.files);
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => uploadRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[18px]">
                upload
              </span>
              <span>{uploading ? "Uploading..." : "Upload Images"}</span>
            </button>
          </div>
        )}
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

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search filename, title, or ALT..."
          className="flex-1 min-w-[220px] px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm"
        />
        {(
          [
            ["all", "All Assets"],
            ["missing_alt", "Missing ALT Text"],
            ["featured", "Featured"],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`px-3 py-1.5 rounded-full font-label text-label-sm ${
              filter === k
                ? "bg-light-primary text-light-on-primary"
                : "bg-light-surface border border-light-outline-variant"
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {loading ? (
            <p className="text-body-sm text-light-on-surface-variant">
              Loading media...
            </p>
          ) : (
            filtered.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => void inspectAsset(a)}
                className={`text-left rounded-lg border overflow-hidden bg-light-surface transition-colors ${
                  selected?.id === a.id
                    ? "border-light-primary ring-1 ring-light-primary"
                    : "border-light-outline-variant hover:border-light-primary"
                }`}
              >
                <img
                  src={a.url}
                  alt={a.altText || a.title}
                  width={240}
                  height={160}
                  loading="lazy"
                  className="w-full h-28 object-cover bg-light-surface-container-low border-b border-light-outline-variant"
                />
                <div className="p-2 flex flex-col gap-0.5">
                  <span className="font-label text-[11px] text-light-on-surface truncate">
                    {a.title || a.filename}
                  </span>
                  <span className="text-[10px] text-light-on-surface-variant truncate">
                    {a.altText ? "ALT OK" : "⚠ Missing ALT"} ·{" "}
                    {Math.round(a.sizeBytes / 1024)} KB
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-4 rounded-lg bg-light-surface border border-light-outline-variant p-4 sticky top-4">
          {selected ? (
            <div className="flex flex-col gap-3">
              <img
                src={selected.url}
                alt={selected.altText || selected.title}
                className="w-full h-44 object-cover rounded-md border border-light-outline-variant"
              />
              <code className="text-[11px] break-all bg-light-surface-container-low p-2 rounded">
                {selected.url}
              </code>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Title</span>
                <input
                  type="text"
                  disabled={!canWrite}
                  value={selected.title}
                  onChange={(e) =>
                    setSelected({ ...selected, title: e.target.value })
                  }
                  className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">
                  ALT Text (SEO &amp; Accessibility)
                </span>
                <input
                  type="text"
                  disabled={!canWrite}
                  value={selected.altText}
                  onChange={(e) =>
                    setSelected({ ...selected, altText: e.target.value })
                  }
                  className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Caption</span>
                <input
                  type="text"
                  disabled={!canWrite}
                  value={selected.caption}
                  onChange={(e) =>
                    setSelected({ ...selected, caption: e.target.value })
                  }
                  className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
                />
              </label>

              {selected.url.startsWith("/api/uploads/") && (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">
                    File Name (updates CMS references)
                  </span>
                  <input
                    type="text"
                    disabled={!canWrite}
                    value={renameInput}
                    onChange={(e) => setRenameInput(e.target.value)}
                    className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm font-mono"
                  />
                </label>
              )}

              <label className="inline-flex items-center gap-2 text-body-sm">
                <input
                  type="checkbox"
                  disabled={!canWrite}
                  checked={selected.isFeatured}
                  onChange={(e) =>
                    setSelected({ ...selected, isFeatured: e.target.checked })
                  }
                />
                <span>Mark as Featured Image</span>
              </label>

              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
                <span className="font-label text-label-sm">
                  Used In ({usage.length} location{usage.length === 1 ? "" : "s"})
                </span>
                {usage.length === 0 ? (
                  <span className="text-[12px] text-light-on-surface-variant">
                    Not currently referenced by any page, blog, or property.
                  </span>
                ) : (
                  usage.map((u, i) => (
                    <span
                      key={i}
                      className="text-[12px] text-light-on-surface truncate"
                    >
                      • {u.label}
                    </span>
                  ))
                )}
              </div>

              {canWrite && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleSaveMeta()}
                    className="flex-1 px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    Save Metadata
                  </button>
                  {selected.url.startsWith("/api/uploads/") && (
                    <>
                      <input
                        ref={replaceRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const fd = new FormData();
                          fd.append("file", file);
                          await fetch(`/api/admin/media/${selected.id}`, {
                            method: "PATCH",
                            body: fd,
                          });
                          await load();
                          setMsg({ type: "ok", text: "Replaced image file." });
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => replaceRef.current?.click()}
                        className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-sm"
                      >
                        Replace
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleDelete(false)}
                    className="px-3 py-2 rounded border border-light-error/30 text-light-error font-label text-label-sm"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-body-sm text-light-on-surface-variant">
              Select an image from the library to edit its ALT text, caption,
              filename, or inspect where it is used.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
