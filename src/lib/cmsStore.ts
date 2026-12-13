import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import {
  BLOGS,
  CORRIDORS,
  FEATURED_BLOG_POST,
  PROPERTIES,
  type CorridorItem,
  type PropertyItem,
} from "@/data/flexettle";
import type { BlogPost } from "./cmsTypes";

const DATA_DIR = path.join(process.cwd(), "data");
const PROPERTIES_FILE = path.join(DATA_DIR, "cms-properties.json");
const BLOGS_FILE = path.join(DATA_DIR, "cms-blogs.json");

export interface StorageBackendInfo {
  dataDriver: "supabase" | "local-json";
  mediaDriver: "vercel-blob" | "supabase-storage" | "local-public";
}

export function getStorageBackendInfo(): StorageBackendInfo {
  const hasSupabase = Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  const hasVercelBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

  return {
    dataDriver: hasSupabase ? "supabase" : "local-json",
    mediaDriver: hasVercelBlob
      ? "vercel-blob"
      : hasSupabase
        ? "supabase-storage"
        : "local-public",
  };
}

function buildInitialBlogs(): BlogPost[] {
  const featuredHtml = [
    ...FEATURED_BLOG_POST.intro.map((p) => `<p>${p}</p>`),
    "<h2>Bootstrapped to Series A: Choosing by Growth Stage</h2>",
    ...FEATURED_BLOG_POST.stages.map(
      (s) => `<h3>${s.stage}</h3><p>${s.description}</p>`
    ),
    "<h2>Beating High Upfront Costs: Zero CapEx Benefits</h2>",
    ...FEATURED_BLOG_POST.financialBenefits.map(
      (b) => `<h3>${b.title}</h3><p>${b.description}</p>`
    ),
  ].join("\n");

  return BLOGS.map((b, idx) => {
    const isFeaturedPost = b.slug === FEATURED_BLOG_POST.slug;
    const defaultContent = `<p>${b.excerpt}</p><h2>Executive Advisory Perspective</h2><p>Flexettle advises multinational enterprises, scaling startups, and Japanese &amp; Korean corporate teams across Gurugram's key Grade-A commercial and executive residential corridors. Speak with our advisory desk for tailored benchmarks, compliance checklists, and current availability.</p>`;

    return {
      slug: b.slug,
      title: b.title,
      excerpt: b.excerpt,
      contentHtml: isFeaturedPost ? featuredHtml : defaultContent,
      coverImage: isFeaturedPost
        ? "/images/korea-desk-workspace.webp"
        : idx % 2 === 0
          ? "/images/hero-cyber-city.webp"
          : "/images/japan-desk-apartment.webp",
      author: "Flexettle Advisory Desk",
      category: b.category,
      tags: [b.category, "Gurugram", "Corporate Real Estate"],
      readTime: b.readTime,
      publishDate: `2026-0${Math.max(1, 9 - Math.floor(idx / 2))}-${String(18 - idx).padStart(2, "0")}`,
      status: "published" as const,
      featured: Boolean(b.hasFullPost),
      metaTitle: `${b.title} | Flexettle`,
      metaDescription: b.excerpt,
      comparisonRows: isFeaturedPost
        ? FEATURED_BLOG_POST.comparisonRows
        : undefined,
      faqs: isFeaturedPost ? FEATURED_BLOG_POST.faqs : undefined,
      updatedAt: "2026-12-09T00:00:00.000Z",
    };
  });
}

// ---------- Supabase REST Helpers (when env vars configured on Vercel) ----------

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}

async function supabaseRequest<T>(
  table: string,
  method: "GET" | "POST" | "DELETE",
  query = "",
  body?: unknown
): Promise<T | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;

  const headers: Record<string, string> = {
    apikey: cfg.key,
    Authorization: `Bearer ${cfg.key}`,
    "Content-Type": "application/json",
  };
  if (method === "POST") {
    headers["Prefer"] = "resolution=merge-duplicates,return=representation";
  }

  const res = await fetch(`${cfg.url}/rest/v1/${table}${query}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Supabase ${method} ${table} failed (${res.status}): ${text}`);
  }

  if (method === "DELETE") return null;
  return (await res.json()) as T;
}

// ---------- Local JSON Helpers (Zero-config local development fallback) ----------

async function readLocalJson<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function writeLocalJson<T>(filePath: string, data: T): Promise<void> {
  try {
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "EROFS" || code === "EACCES") {
      throw new Error(
        "Read-only filesystem detected (Vercel). Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your Vercel environment variables to enable live cloud persistence."
      );
    }
    throw err;
  }
}

// ---------- Properties CRUD ----------

export async function getLiveProperties(): Promise<PropertyItem[]> {
  const supabase = getSupabaseConfig();
  if (supabase) {
    try {
      const rows = await supabaseRequest<
        { slug: string; sort_order: number; data: PropertyItem }[]
      >("flexettle_properties", "GET", "?select=slug,sort_order,data&order=sort_order.asc");

      if (rows && rows.length > 0) {
        return rows.map((r) => r.data);
      }

      // Seed Supabase on first boot
      await supabaseRequest(
        "flexettle_properties",
        "POST",
        "?on_conflict=slug",
        PROPERTIES.map((prop, i) => ({
          slug: prop.slug,
          sort_order: i + 1,
          data: prop,
          updated_at: new Date().toISOString(),
        }))
      );
      return PROPERTIES;
    } catch (err) {
      console.error("[cmsStore] Supabase properties read fallback:", err);
      return PROPERTIES;
    }
  }

  const local = await readLocalJson<PropertyItem[]>(PROPERTIES_FILE);
  if (local && Array.isArray(local)) {
    return local;
  }

  // Seed local JSON on first read when writable
  try {
    await writeLocalJson(PROPERTIES_FILE, PROPERTIES);
  } catch {
    // Ignore on read-only environments during SSR read
  }
  return PROPERTIES;
}

export async function getLivePropertyBySlug(
  slug: string
): Promise<PropertyItem | undefined> {
  const all = await getLiveProperties();
  return all.find((p) => p.slug === slug);
}

export async function getLiveCorridors(): Promise<CorridorItem[]> {
  const properties = await getLiveProperties();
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
  previousSlug?: string
): Promise<PropertyItem> {
  const normalized: PropertyItem = {
    ...property,
    availabilityLabel: property.availability
      .map((m) => (m === "rent" ? "Rent" : m === "buy" ? "Buy" : "Managed"))
      .join(" · "),
    heroImage: property.gallery[0] ?? property.heroImage,
  };

  const supabase = getSupabaseConfig();
  if (supabase) {
    if (previousSlug && previousSlug !== normalized.slug) {
      await supabaseRequest(
        "flexettle_properties",
        "DELETE",
        `?slug=eq.${encodeURIComponent(previousSlug)}`
      );
    }
    await supabaseRequest("flexettle_properties", "POST", "?on_conflict=slug", {
      slug: normalized.slug,
      sort_order: normalized.id || 999,
      data: normalized,
      updated_at: new Date().toISOString(),
    });
  } else {
    const list = await getLiveProperties();
    const targetSlug = previousSlug || normalized.slug;
    const idx = list.findIndex((p) => p.slug === targetSlug);
    let next: PropertyItem[];
    if (idx >= 0) {
      next = [...list];
      next[idx] = normalized;
    } else {
      const nextId =
        list.reduce((max, p) => Math.max(max, p.id || 0), 0) + 1;
      next = [{ ...normalized, id: normalized.id || nextId }, ...list];
    }
    await writeLocalJson(PROPERTIES_FILE, next);
  }

  revalidatePropertyPaths(normalized.slug, previousSlug);
  return normalized;
}

export async function deleteLiveProperty(slug: string): Promise<boolean> {
  const supabase = getSupabaseConfig();
  if (supabase) {
    await supabaseRequest(
      "flexettle_properties",
      "DELETE",
      `?slug=eq.${encodeURIComponent(slug)}`
    );
  } else {
    const list = await getLiveProperties();
    const next = list.filter((p) => p.slug !== slug);
    if (next.length === list.length) return false;
    await writeLocalJson(PROPERTIES_FILE, next);
  }

  revalidatePropertyPaths(slug);
  return true;
}

function revalidatePropertyPaths(slug: string, previousSlug?: string): void {
  try {
    revalidatePath("/");
    revalidatePath("/properties");
    revalidatePath(`/properties/${slug}`);
    if (previousSlug && previousSlug !== slug) {
      revalidatePath(`/properties/${previousSlug}`);
    }
    revalidatePath("/services");
  } catch {
    // No-op outside Next.js request context
  }
}

// ---------- Blogs CRUD ----------

export async function getLiveBlogs(
  options: { includeDrafts?: boolean } = {}
): Promise<BlogPost[]> {
  const { includeDrafts = false } = options;
  let posts: BlogPost[];

  const supabase = getSupabaseConfig();
  if (supabase) {
    try {
      const rows = await supabaseRequest<
        { slug: string; publish_date: string; data: BlogPost }[]
      >("flexettle_blogs", "GET", "?select=slug,publish_date,data&order=publish_date.desc");

      if (rows && rows.length > 0) {
        posts = rows.map((r) => r.data);
      } else {
        const seed = buildInitialBlogs();
        await supabaseRequest(
          "flexettle_blogs",
          "POST",
          "?on_conflict=slug",
          seed.map((post) => ({
            slug: post.slug,
            publish_date: post.publishDate,
            data: post,
            updated_at: post.updatedAt,
          }))
        );
        posts = seed;
      }
    } catch (err) {
      console.error("[cmsStore] Supabase blogs read fallback:", err);
      posts = buildInitialBlogs();
    }
  } else {
    const local = await readLocalJson<BlogPost[]>(BLOGS_FILE);
    if (local && Array.isArray(local)) {
      posts = local;
    } else {
      posts = buildInitialBlogs();
      try {
        await writeLocalJson(BLOGS_FILE, posts);
      } catch {
        // Ignore on read-only environments during SSR read
      }
    }
  }

  const filtered = includeDrafts
    ? posts
    : posts.filter((p) => p.status === "published");

  return filtered.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return (b.publishDate || "").localeCompare(a.publishDate || "");
  });
}

export async function getLiveBlogBySlug(
  slug: string,
  options: { includeDrafts?: boolean } = {}
): Promise<BlogPost | undefined> {
  const all = await getLiveBlogs({ includeDrafts: options.includeDrafts });
  return all.find((b) => b.slug === slug);
}

export async function upsertLiveBlog(
  post: BlogPost,
  previousSlug?: string
): Promise<BlogPost> {
  const normalized: BlogPost = {
    ...post,
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseConfig();
  if (supabase) {
    if (previousSlug && previousSlug !== normalized.slug) {
      await supabaseRequest(
        "flexettle_blogs",
        "DELETE",
        `?slug=eq.${encodeURIComponent(previousSlug)}`
      );
    }
    await supabaseRequest("flexettle_blogs", "POST", "?on_conflict=slug", {
      slug: normalized.slug,
      publish_date: normalized.publishDate,
      data: normalized,
      updated_at: normalized.updatedAt,
    });
  } else {
    const list = await getLiveBlogs({ includeDrafts: true });
    const targetSlug = previousSlug || normalized.slug;
    const idx = list.findIndex((b) => b.slug === targetSlug);
    let next: BlogPost[];
    if (idx >= 0) {
      next = [...list];
      next[idx] = normalized;
    } else {
      next = [normalized, ...list];
    }
    await writeLocalJson(BLOGS_FILE, next);
  }

  revalidateBlogPaths(normalized.slug, previousSlug);
  return normalized;
}

export async function deleteLiveBlog(slug: string): Promise<boolean> {
  const supabase = getSupabaseConfig();
  if (supabase) {
    await supabaseRequest(
      "flexettle_blogs",
      "DELETE",
      `?slug=eq.${encodeURIComponent(slug)}`
    );
  } else {
    const list = await getLiveBlogs({ includeDrafts: true });
    const next = list.filter((b) => b.slug !== slug);
    if (next.length === list.length) return false;
    await writeLocalJson(BLOGS_FILE, next);
  }

  revalidateBlogPaths(slug);
  return true;
}

function revalidateBlogPaths(slug: string, previousSlug?: string): void {
  try {
    revalidatePath("/");
    revalidatePath("/blogs");
    revalidatePath(`/blogs/${slug}`);
    if (previousSlug && previousSlug !== slug) {
      revalidatePath(`/blogs/${previousSlug}`);
    }
  } catch {
    // No-op outside Next.js request context
  }
}
