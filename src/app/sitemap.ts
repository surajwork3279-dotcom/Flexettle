import type { MetadataRoute } from "next";
import {
  getAllSettings,
  listBlogs,
  listPages,
} from "@/lib/db/repositories";
import {
  isBlogIndexable,
  isPageIndexable,
  resolveSiteUrl,
} from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, pages, blogs] = await Promise.all([
    getAllSettings(),
    listPages(),
    listBlogs({ includeDrafts: true }),
  ]);

  if (settings.site_global.discourageSearchEngines) {
    return [];
  }

  const siteUrl = resolveSiteUrl(settings.site_global);
  const seen = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  for (const page of pages) {
    if (!isPageIndexable(page, settings.site_global)) continue;
    const url = `${siteUrl}${page.slug === "/" ? "/" : page.slug}`;
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({
      url,
      lastModified: new Date(page.updatedAt || Date.now()),
      changeFrequency: page.sitemapChangeFreq || "weekly",
      priority: Number(page.sitemapPriority ?? 0.8),
    });
  }

  for (const post of blogs) {
    if (!isBlogIndexable(post, settings.site_global)) continue;
    const url = `${siteUrl}/blogs/${post.slug}`;
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({
      url,
      lastModified: new Date(post.updatedAt || post.publishDate || Date.now()),
      changeFrequency: post.sitemapChangeFreq || "monthly",
      priority: Number(post.sitemapPriority ?? 0.7),
    });
  }

  return entries;
}
