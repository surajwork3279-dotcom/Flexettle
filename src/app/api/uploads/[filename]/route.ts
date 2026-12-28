import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getUploadsDir } from "@/lib/db/client";

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safeName = path.basename(filename);
  if (
    !safeName ||
    safeName !== filename ||
    !/^[a-zA-Z0-9._-]+$/.test(safeName)
  ) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  const candidatePaths = [
    path.join(getUploadsDir(), safeName),
    path.join(process.cwd(), "public", "images", "uploads", safeName),
  ];

  for (const filePath of candidatePaths) {
    try {
      const buffer = await readFile(/*turbopackIgnore: true*/ filePath);
      const ext = path.extname(safeName).toLowerCase();
      const contentType =
        ext === ".webp"
          ? "image/webp"
          : ext === ".png"
            ? "image/png"
            : ext === ".svg"
              ? "image/svg+xml"
              : ext === ".avif"
                ? "image/avif"
                : ext === ".gif"
                  ? "image/gif"
                  : "image/jpeg";

      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch {
      // try next path
    }
  }

  return NextResponse.json({ error: "Image not found" }, { status: 404 });
}
