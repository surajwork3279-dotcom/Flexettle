import { rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { hasPermission, requirePermission } from "@/lib/adminAuth";
import { slugify } from "@/lib/cmsTypes";
import { getUploadsDir } from "@/lib/db/client";
import {
  deleteMedia,
  findMediaUsage,
  getMediaById,
  recordAuditLog,
  replaceMediaUrlReferences,
  upsertMedia,
} from "@/lib/db/repositories";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("media.read");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const asset = await getMediaById(id);
  if (!asset) {
    return NextResponse.json(
      { ok: false, error: "Media asset not found." },
      { status: 404 }
    );
  }
  const usage = await findMediaUsage(asset.url);
  return NextResponse.json({ ok: true, media: asset, usage });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("media.write");
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await getMediaById(id);
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Media asset not found." },
        { status: 404 }
      );
    }

    const contentType = request.headers.get("content-type") || "";

    // Replace underlying file via multipart form-data
    if (contentType.includes("multipart/form-data")) {
      const fd = await request.formData();
      const file = fd.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { ok: false, error: "No replacement image provided." },
          { status: 400 }
        );
      }
      if (!existing.url.startsWith("/api/uploads/")) {
        return NextResponse.json(
          {
            ok: false,
            error: "Only uploaded media files can have their binary replaced in-place.",
          },
          { status: 400 }
        );
      }
      const inputBuffer = Buffer.from(await file.arrayBuffer());
      const processed = await sharp(inputBuffer)
        .rotate()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 82, effort: 5 })
        .toBuffer({ resolveWithObject: true });

      const diskName = path.basename(existing.url);
      await writeFile(
        /*turbopackIgnore: true*/ path.join(getUploadsDir(), diskName),
        processed.data
      );

      const saved = await upsertMedia({
        ...existing,
        sizeBytes: processed.data.byteLength,
        width: processed.info.width,
        height: processed.info.height,
        originalName: file.name,
      });
      return NextResponse.json({ ok: true, media: saved });
    }

    const body = (await request.json()) as {
      title?: string;
      altText?: string;
      caption?: string;
      isFeatured?: boolean;
      newFilename?: string;
    };

    let nextUrl = existing.url;
    let nextFilename = existing.filename;

    // Safe rename for uploaded assets (updates file on disk + all CMS references)
    if (
      body.newFilename &&
      body.newFilename.trim() &&
      existing.url.startsWith("/api/uploads/")
    ) {
      const ext = path.extname(existing.filename) || ".webp";
      const cleanBase = slugify(body.newFilename.replace(/\.[^.]+$/, ""));
      if (cleanBase) {
        const candidateName = `${cleanBase}${ext}`;
        if (candidateName !== existing.filename) {
          const uploadsDir = getUploadsDir();
          const oldPath = path.join(
            /*turbopackIgnore: true*/ uploadsDir,
            path.basename(existing.url)
          );
          const newPath = path.join(
            /*turbopackIgnore: true*/ uploadsDir,
            candidateName
          );
          await rename(/*turbopackIgnore: true*/ oldPath, /*turbopackIgnore: true*/ newPath);
          nextFilename = candidateName;
          nextUrl = `/api/uploads/${candidateName}`;
          await replaceMediaUrlReferences(existing.url, nextUrl);
        }
      }
    }

    const saved = await upsertMedia({
      ...existing,
      filename: nextFilename,
      url: nextUrl,
      title: body.title !== undefined ? body.title.trim() : existing.title,
      altText: body.altText !== undefined ? body.altText.trim() : existing.altText,
      caption: body.caption !== undefined ? body.caption.trim() : existing.caption,
      isFeatured:
        body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured,
    });

    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "media.update",
      entityType: "media",
      entityId: saved.id,
      details: { altText: saved.altText, url: saved.url },
    });

    return NextResponse.json({ ok: true, media: saved });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to update media.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission("media.write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const asset = await getMediaById(id);
  if (!asset) {
    return NextResponse.json(
      { ok: false, error: "Media asset not found." },
      { status: 404 }
    );
  }

  const url = new URL(request.url);
  const force = url.searchParams.get("force") === "1";
  const usage = await findMediaUsage(asset.url);

  if (usage.length > 0) {
    if (!force) {
      return NextResponse.json(
        {
          ok: false,
          code: "MEDIA_IN_USE",
          error: `This image is currently referenced in ${usage.length} place(s). Confirm force delete or detach it first.`,
          usage,
        },
        { status: 409 }
      );
    }
    if (!hasPermission(auth.role, "media.force_delete")) {
      return NextResponse.json(
        {
          ok: false,
          error: "Only Admins can force-delete media assets that are currently in use.",
          usage,
        },
        { status: 403 }
      );
    }
  }

  await deleteMedia(asset.id);
  if (asset.url.startsWith("/api/uploads/")) {
    const diskPath = path.join(getUploadsDir(), path.basename(asset.url));
    await unlink(/*turbopackIgnore: true*/ diskPath).catch(() => {});
  }

  await recordAuditLog({
    userId: auth.user.id,
    username: auth.username,
    role: auth.role,
    action: "media.delete",
    entityType: "media",
    entityId: asset.id,
    details: { url: asset.url, forced: force },
  });

  return NextResponse.json({ ok: true, deletedId: asset.id });
}
