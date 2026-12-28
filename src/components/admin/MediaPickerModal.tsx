"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaAsset } from "@/lib/cmsTypes";

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
  title?: string;
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  title = "Choose Image from Media Library",
}: MediaPickerModalProps) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    fetch("/api/admin/media", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { media?: MediaAsset[] }) => {
        setAssets(j.media || []);
      })
      .catch(() => setError("Failed to load Media Library."))
      .finally(() => setLoading(false));
  }, [open]);

  if (!open) return null;

  const filtered = assets.filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      a.filename.toLowerCase().includes(q) ||
      a.title.toLowerCase().includes(q) ||
      a.altText.toLowerCase().includes(q) ||
      a.url.toLowerCase().includes(q)
    );
  });

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = (await res.json()) as {
        ok?: boolean;
        media?: MediaAsset;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.media) {
        throw new Error(json.error || "Upload failed");
      }
      setAssets((prev) => [json.media!, ...prev]);
      onSelect(json.media);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-ambient">
        <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
          <h3 className="font-headline text-title-lg text-light-on-surface">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="w-9 h-9 rounded border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface hover:border-light-primary"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="px-5 py-3 bg-light-surface-container-low border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename, title, or ALT text..."
            className="flex-1 min-w-[200px] px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface outline-none focus:border-light-primary"
          />
          <div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleUpload(file);
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-md disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[16px]">
                upload
              </span>
              <span>{uploading ? "Uploading..." : "Upload New Image"}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-3 px-3 py-2 rounded bg-light-error-container text-light-on-error-container text-body-sm">
            {error}
          </div>
        )}

        <div className="p-5 overflow-y-auto flex-1">
          {loading ? (
            <p className="text-body-sm text-light-on-surface-variant">
              Loading media library...
            </p>
          ) : filtered.length === 0 ? (
            <p className="text-body-sm text-light-on-surface-variant">
              No matching images found. Upload a new image above.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filtered.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect(asset);
                    onClose();
                  }}
                  className="text-left rounded-lg border border-light-outline-variant hover:border-light-primary bg-light-surface overflow-hidden flex flex-col transition-colors"
                >
                  <img
                    src={asset.url}
                    alt={asset.altText || asset.title}
                    width={240}
                    height={160}
                    loading="lazy"
                    className="w-full h-28 object-cover bg-light-surface-container-low border-b border-light-outline-variant"
                  />
                  <div className="p-2 flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-light-on-surface truncate">
                      {asset.title || asset.filename}
                    </span>
                    <span className="font-body text-[11px] text-light-on-surface-variant truncate">
                      {asset.altText ? `ALT: ${asset.altText}` : "⚠ Missing ALT"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
