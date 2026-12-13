"use client";

import { useRef, useState, type DragEvent } from "react";

export interface UploadedImageResult {
  url: string;
  width: number;
  height: number;
  sizeBytes: number;
  fileName: string;
}

interface AdminImageDropzoneProps {
  folder?: string;
  multiple?: boolean;
  label?: string;
  compact?: boolean;
  onUploaded: (items: UploadedImageResult[]) => void;
  onError?: (message: string) => void;
}

export function AdminImageDropzone({
  folder = "uploads",
  multiple = false,
  label = "Drag & drop images here, or click to browse (auto-converted to WebP)",
  compact = false,
  onUploaded,
  onError,
}: AdminImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) {
      onError?.("Please select valid image files (JPG, PNG, or WebP).");
      return;
    }

    const batch = multiple ? files : [files[0]];
    setUploading(true);
    setStatusText(
      `Optimizing ${batch.length} ${batch.length === 1 ? "image" : "images"} to WebP...`
    );

    const results: UploadedImageResult[] = [];
    try {
      for (const file of batch) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", folder);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const json = (await res.json()) as {
          ok?: boolean;
          url?: string;
          width?: number;
          height?: number;
          sizeBytes?: number;
          error?: string;
        };

        if (!res.ok || !json.ok || !json.url) {
          throw new Error(json.error || `Failed to upload ${file.name}`);
        }

        results.push({
          url: json.url,
          width: json.width ?? 0,
          height: json.height ?? 0,
          sizeBytes: json.sizeBytes ?? 0,
          fileName: file.name,
        });
      }

      if (results.length > 0) {
        onUploaded(results);
        const totalKb = Math.round(
          results.reduce((sum, r) => sum + r.sizeBytes, 0) / 1024
        );
        setStatusText(
          `Uploaded ${results.length} WebP ${results.length === 1 ? "image" : "images"} (${totalKb} KB total)`
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Image upload failed.";
      setStatusText(null);
      onError?.(msg);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) {
      void uploadFiles(e.dataTransfer.files);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => !uploading && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !uploading) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`${
        compact ? "p-4" : "p-6"
      } rounded-xl border-2 border-dashed cursor-pointer transition-colors duration-state-change flex flex-col items-center justify-center text-center gap-2 ${
        dragging
          ? "border-light-primary bg-light-primary-container"
          : "border-light-outline-variant bg-light-surface-container-low hover:border-light-primary"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            void uploadFiles(e.target.files);
          }
        }}
      />
      <div className="w-10 h-10 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center">
        <span
          className="material-symbols-outlined text-[22px]"
          aria-hidden="true"
        >
          {uploading ? "hourglass_top" : "cloud_upload"}
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="font-label text-label-lg text-light-on-surface">
          {uploading ? "Converting & uploading to WebP..." : label}
        </span>
        <span className="font-body text-body-sm text-light-on-surface-variant">
          {statusText || "JPG, PNG, or WebP · Max 15 MB · Auto-compressed to WebP (max 1400px)"}
        </span>
      </div>
    </div>
  );
}
