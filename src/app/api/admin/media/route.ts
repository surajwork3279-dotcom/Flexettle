import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { requirePermission } from "@/lib/adminAuth";
import { slugify, type MediaAsset } from "@/lib/cmsTypes";
import { getUploadsDir } from "@/lib/db/client";
import { createEntityId } from "@/lib/db/password";
import {
  findMediaUsage,
  listMedia,
  recordAuditLog,
  upsertMedia,
} from "@/lib/db/repositories";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
  "image/gif",
]);

export async function GET(request: Request) {
  const auth = await requirePermission("media.read");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const includeUsage = url.searchParams.get("usage") === "1";
  const assets = await listMedia();

  if (!includeUsage) {
    return NextResponse.json({ ok: true, media: assets });
  }

  const usageMap: Record<string, Awaited<ReturnType<typeof findMediaUsage>>> = {};
  for (const item of assets) {
    usageMap[item.id] = await findMediaUsage(item.url);
  }
  return NextResponse.json({ ok: true, media: assets, usageMap });
}

export async function POST(request: Request) {
  const auth = await requirePermission("media.write");
  if (!auth.ok) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = formData.get("folder");
    const altRaw = formData.get("altText");
    const captionRaw = formData.get("caption");
    const titleRaw = formData.get("title");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No image file provided." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Image exceeds maximum size of 10 MB." },
        { status: 400 }
      );
    }
    if (file.type && !ALLOWED_MIMES.has(file.type.toLowerCase())) {
      return NextResponse.json(
        {
          ok: false,
          error: "Unsupported file format. Allowed: PNG, JPG, WebP, AVIF, SVG, GIF.",
        },
        { status: 400 }
      );
    }

    const folder =
      typeof folderRaw === "string" && folderRaw.trim()
        ? slugify(folderRaw)
        : "uploads";
    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "image";
    const isSvg = file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");

    let outBuffer: Buffer;
    let fileName: string;
    let mimeType: string;
    let width: number | null = null;
    let height: number | null = null;

    if (isSvg) {
      outBuffer = inputBuffer;
      fileName = `${Date.now()}-${baseName}.svg`;
      mimeType = "image/svg+xml";
    } else {
      const processed = await sharp(inputBuffer)
        .rotate()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 82, effort: 5 })
        .toBuffer({ resolveWithObject: true });
      outBuffer = processed.data;
      width = processed.info.width;
      height = processed.info.height;
      fileName = `${Date.now()}-${baseName}.webp`;
      mimeType = "image/webp";
    }

    const uploadsDir = getUploadsDir();
    await mkdir(/*turbopackIgnore: true*/ uploadsDir, { recursive: true });
    await writeFile(/*turbopackIgnore: true*/ path.join(uploadsDir, fileName), outBuffer);

    const publicUrl = `/api/uploads/${fileName}`;
    const now = new Date().toISOString();
    const humanTitle =
      (typeof titleRaw === "string" && titleRaw.trim()) ||
      baseName.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

    const asset: MediaAsset = {
      id: createEntityId("med"),
      filename: fileName,
      originalName: file.name,
      url: publicUrl,
      mimeType,
      sizeBytes: outBuffer.byteLength,
      width,
      height,
      altText: typeof altRaw === "string" ? altRaw.trim() : "",
      caption: typeof captionRaw === "string" ? captionRaw.trim() : "",
      title: humanTitle,
      isFeatured: false,
      folder,
      uploadedBy: auth.username,
      createdAt: now,
      updatedAt: now,
    };

    const saved = await upsertMedia(asset);
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "media.upload",
      entityType: "media",
      entityId: saved.id,
      details: { url: saved.url, sizeBytes: saved.sizeBytes },
    });

    return NextResponse.json({ ok: true, media: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Media upload failed.",
      },
      { status: 500 }
    );
  }
}
