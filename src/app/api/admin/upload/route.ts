import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { requirePermission } from "@/lib/adminAuth";
import { slugify, type MediaAsset } from "@/lib/cmsTypes";
import { getUploadsDir } from "@/lib/db/client";
import { createEntityId } from "@/lib/db/password";
import { upsertMedia } from "@/lib/db/repositories";

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
]);

export async function POST(request: Request) {
  const auth = await requirePermission("media.write");
  if (!auth.ok) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = formData.get("folder");
    const folder =
      typeof folderRaw === "string" && folderRaw.trim()
        ? slugify(folderRaw)
        : "uploads";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No image file provided." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Image exceeds maximum size of 15 MB." },
        { status: 400 }
      );
    }

    if (file.type && !ALLOWED_MIME.has(file.type.toLowerCase())) {
      return NextResponse.json(
        {
          ok: false,
          error: "Unsupported image format. Please upload JPG, PNG, WebP, or SVG.",
        },
        { status: 400 }
      );
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "image";
    const isSvg = file.type === "image/svg+xml";

    let outBuffer: Buffer;
    let fileName: string;
    let width: number | null = null;
    let height: number | null = null;
    let mimeType = "image/webp";

    if (isSvg) {
      outBuffer = inputBuffer;
      fileName = `${Date.now()}-${baseName}.svg`;
      mimeType = "image/svg+xml";
    } else {
      const processed = await sharp(inputBuffer)
        .rotate()
        .resize({ width: 1400, withoutEnlargement: true })
        .webp({ quality: 80, effort: 5 })
        .toBuffer({ resolveWithObject: true });
      outBuffer = processed.data;
      width = processed.info.width;
      height = processed.info.height;
      fileName = `${Date.now()}-${baseName}.webp`;
    }

    // Write into persistent Docker / local volume (/app/data/uploads or ./data/uploads)
    const uploadsDir = getUploadsDir();
    await mkdir(/*turbopackIgnore: true*/ uploadsDir, { recursive: true });
    await writeFile(/*turbopackIgnore: true*/ path.join(uploadsDir, fileName), outBuffer);

    const url = `/api/uploads/${fileName}`;
    const now = new Date().toISOString();
    const asset: MediaAsset = {
      id: createEntityId("med"),
      filename: fileName,
      originalName: file.name,
      url,
      mimeType,
      sizeBytes: outBuffer.byteLength,
      width,
      height,
      altText: "",
      caption: "",
      title: baseName.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      isFeatured: false,
      folder,
      uploadedBy: auth.username,
      createdAt: now,
      updatedAt: now,
    };
    await upsertMedia(asset);

    return NextResponse.json({
      ok: true,
      url,
      mediaId: asset.id,
      width: width ?? 0,
      height: height ?? 0,
      sizeBytes: outBuffer.byteLength,
      format: isSvg ? "svg" : "webp",
      storage: "docker-volume",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Image upload failed.",
      },
      { status: 500 }
    );
  }
}
