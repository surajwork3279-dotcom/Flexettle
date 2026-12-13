import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { requireAdminSession } from "@/lib/adminAuth";
import { slugify } from "@/lib/cmsTypes";

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

export async function POST(request: Request) {
  const auth = await requireAdminSession();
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
          error: "Unsupported image format. Please upload JPG, PNG, or WebP.",
        },
        { status: 400 }
      );
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());

    // Automatically optimize & convert to high-quality WebP (max width 1400px)
    const { data: webpBuffer, info } = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1400, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toBuffer({ resolveWithObject: true });

    const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "image";
    const fileName = `${Date.now()}-${baseName}.webp`;

    // 1. Vercel Blob (Production when BLOB_READ_WRITE_TOKEN is set)
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blobRes = await fetch(
        `https://blob.vercel-storage.com/${folder}/${fileName}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
            "Content-Type": "image/webp",
            "x-api-version": "7",
            "x-content-type": "image/webp",
          },
          body: new Uint8Array(webpBuffer),
        }
      );

      if (!blobRes.ok) {
        const msg = await blobRes.text().catch(() => "");
        throw new Error(`Vercel Blob upload failed (${blobRes.status}): ${msg}`);
      }

      const blobJson = (await blobRes.json()) as { url: string };
      return NextResponse.json({
        ok: true,
        url: blobJson.url,
        width: info.width,
        height: info.height,
        sizeBytes: webpBuffer.byteLength,
        format: "webp",
        storage: "vercel-blob",
      });
    }

    // 2. Supabase Storage (Production when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set)
    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabaseUrl = process.env.SUPABASE_URL.replace(/\/$/, "");
      const bucket = process.env.SUPABASE_STORAGE_BUCKET || "flexettle-media";
      const objectPath = `${folder}/${fileName}`;

      const uploadRes = await fetch(
        `${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`,
        {
          method: "POST",
          headers: {
            apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
            Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
            "Content-Type": "image/webp",
            "x-upsert": "true",
          },
          body: new Uint8Array(webpBuffer),
        }
      );

      if (!uploadRes.ok) {
        const msg = await uploadRes.text().catch(() => "");
        throw new Error(
          `Supabase Storage upload failed (${uploadRes.status}): ${msg}`
        );
      }

      const publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
      return NextResponse.json({
        ok: true,
        url: publicUrl,
        width: info.width,
        height: info.height,
        sizeBytes: webpBuffer.byteLength,
        format: "webp",
        storage: "supabase-storage",
      });
    }

    // 3. Local Development Fallback -> public/images/uploads/ served via /api/uploads/
    const uploadsDir = path.join(process.cwd(), "public", "images", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, fileName), webpBuffer);

    return NextResponse.json({
      ok: true,
      url: `/api/uploads/${fileName}`,
      width: info.width,
      height: info.height,
      sizeBytes: webpBuffer.byteLength,
      format: "webp",
      storage: "local-public",
    });
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    const message =
      code === "EROFS" || code === "EACCES"
        ? "Read-only filesystem on Vercel. Set BLOB_READ_WRITE_TOKEN or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY to enable cloud image uploads."
        : err instanceof Error
          ? err.message
          : "Image upload failed.";

    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
