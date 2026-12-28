import { revalidatePath } from "next/cache";
import { CORRIDORS, type CorridorItem, type PropertyItem } from "@/data/flexettle";
import type { BlogPost } from "./cmsTypes";
import { hasPostgres } from "./db/client";
import {
  listBlogs,
  listProperties,
  removeBlog,
  removeProperty,
  saveBlog,
  saveProperty,
} from "./db/repositories";

export interface StorageBackendInfo {
  dataDriver: "postgres" | "local-json";
  mediaDriver: "docker-volume" | "vercel-blob" | "local-volume";
}

export function getStorageBackendInfo(): StorageBackendInfo {
  const isPg = hasPostgres();
  const hasVercelBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const hasDockerVolume = Boolean(process.env.DATA_DIR);

  return {
    dataDriver: isPg ? "postgres" : "local-json",
    mediaDriver: hasVercelBlob
      ? "vercel-blob"
      : hasDockerVolume
        ? "docker-volume"
        : "local-volume",
  };
}

export async function getLiveProperties(): Promise<PropertyItem[]> {
  return listProperties();
}

export async function getLivePropertyBySlug(
  slug: string
): Promise<PropertyItem | undefined> {
  const all = await listProperties();
  return all.find((p) => p.slug === slug);
}

export async function getLiveCorridors(): Promise<CorridorItem[]> {
  const properties = await listProperties();
  const counts = new Map<string, number>();
  for (const p of properties) {
    counts.set(p.corridorSlug, (counts.get(p.corridorSlug) ?? 0) + 1);
  }
  return CORRIDORS.map((c) => ({
    ...c,
    count: counts.get(c.slug) ?? 0,
  }));
}

export async function upsertLiveProperty(
  property: PropertyItem,
  previousSlug?: string,
  actor?: { username: string; role: string }
): Promise<PropertyItem> {
  const saved = await saveProperty(property, previousSlug, actor);
  revalidatePropertyPaths(saved.slug, previousSlug);
  return saved;
}

export async function deleteLiveProperty(slug: string): Promise<boolean> {
  const removed = await removeProperty(slug);
  if (removed) revalidatePropertyPaths(slug);
  return removed;
}

export function revalidatePropertyPaths(
  slug: string,
  previousSlug?: string
): void {
  try {
    revalidatePath("/");
    revalidatePath("/properties");
    revalidatePath(`/properties/${slug}`);
    if (previousSlug && previousSlug !== slug) {
      revalidatePath(`/properties/${previousSlug}`);
    }
    revalidatePath("/services");
    revalidatePath("/sitemap.xml");
  } catch {
    // No-op outside Next.js request context
  }
}

export async function getLiveBlogs(
  options: { includeDrafts?: boolean } = {}
): Promise<BlogPost[]> {
  return listBlogs(options);
}

export async function getLiveBlogBySlug(
  slug: string,
  options: { includeDrafts?: boolean } = {}
): Promise<BlogPost | undefined> {
  const all = await listBlogs({ includeDrafts: options.includeDrafts });
  return all.find((b) => b.slug === slug);
}

export async function upsertLiveBlog(
  post: BlogPost,
  previousSlug?: string
): Promise<BlogPost> {
  const saved = await saveBlog(post, previousSlug);
  revalidateBlogPaths(saved.slug, previousSlug);
  return saved;
}

export async function deleteLiveBlog(slug: string): Promise<boolean> {
  const removed = await removeBlog(slug);
  if (removed) revalidateBlogPaths(slug);
  return removed;
}

export function revalidateBlogPaths(
  slug: string,
  previousSlug?: string
): void {
  try {
    revalidatePath("/");
    revalidatePath("/blogs");
    revalidatePath(`/blogs/${slug}`);
    if (previousSlug && previousSlug !== slug) {
      revalidatePath(`/blogs/${previousSlug}`);
    }
    revalidatePath("/sitemap.xml");
  } catch {
    // No-op outside Next.js request context
  }
}

export function revalidatePagePaths(
  slug: string,
  previousSlug?: string
): void {
  try {
    revalidatePath(slug);
    if (previousSlug && previousSlug !== slug) {
      revalidatePath(previousSlug);
    }
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
  } catch {
    // No-op outside request context
  }
}

export function revalidateAllPublicPaths(): void {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");
    revalidatePath("/robots.txt");
  } catch {
    // No-op outside request context
  }
}
