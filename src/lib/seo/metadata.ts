import type { Metadata } from "next";
import {
  normalizePagePath,
  type BlogPost,
  type PageRecord,
  type RobotsTxtSettings,
  type SeoConfig,
  type SiteGlobalSettings,
  type TrackingSettings,
} from "@/lib/cmsTypes";

export function resolveSiteUrl(global?: SiteGlobalSettings): string {
  const raw =
    global?.siteUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://flexettle.com";
  return raw.replace(/\/+$/, "");
}

export function toAbsoluteUrl(urlOrPath: string, siteUrl: string): string {
  const trimmed = (urlOrPath || "").trim();
  if (!trimmed) return siteUrl;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${siteUrl}${trimmed.startsWith("/") ? trimmed : `/${trimmed}`}`;
}

export interface BuildMetadataInput {
  slugPath: string;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackImage?: string;
  seo?: Partial<SeoConfig> | null;
  forceNoIndex?: boolean;
  publishedTime?: string | null;
  modifiedTime?: string | null;
  authors?: string[];
}

export function buildPageMetadata(
  input: BuildMetadataInput,
  globalSettings: SiteGlobalSettings,
  tracking?: TrackingSettings
): Metadata {
  const siteUrl = resolveSiteUrl(globalSettings);
  const seo = input.seo ?? {};
  const cleanPath = normalizePagePath(input.slugPath);
  const selfCanonical = `${siteUrl}${cleanPath === "/" ? "" : cleanPath}`;

  const metaTitle = (seo.metaTitle || "").trim() || input.fallbackTitle;
  const metaDescription =
    (seo.metaDescription || "").trim() ||
    input.fallbackDescription ||
    globalSettings.defaultMetaDescription;

  const useAutoCanonical = seo.autoCanonical !== false;
  const customCanonical = (seo.canonicalUrl || "").trim();
  const canonical =
    !useAutoCanonical && /^https?:\/\//i.test(customCanonical)
      ? customCanonical
      : selfCanonical;

  const discourageAll = Boolean(globalSettings.discourageSearchEngines);
  const noIndex = Boolean(
    input.forceNoIndex || discourageAll || seo.robotsIndex === "noindex"
  );
  const noFollow = Boolean(
    input.forceNoIndex || discourageAll || seo.robotsFollow === "nofollow"
  );

  const ogImageRel =
    (seo.ogImage || "").trim() ||
    input.fallbackImage ||
    globalSettings.defaultOgImage ||
    "/images/hero-cyber-city.webp";
  const ogImageAbs = toAbsoluteUrl(ogImageRel, siteUrl);

  const ogTitle = (seo.ogTitle || "").trim() || metaTitle;
  const ogDescription = (seo.ogDescription || "").trim() || metaDescription;
  const ogUrl = (seo.ogUrl || "").trim()
    ? toAbsoluteUrl(seo.ogUrl!, siteUrl)
    : canonical;
  const ogType = seo.ogType || "website";

  const twitterCard = seo.twitterCard || "summary_large_image";
  const twitterTitle = (seo.twitterTitle || "").trim() || ogTitle;
  const twitterDescription =
    (seo.twitterDescription || "").trim() || ogDescription;
  const twitterImageAbs = toAbsoluteUrl(
    (seo.twitterImage || "").trim() || ogImageRel,
    siteUrl
  );

  const verification: Metadata["verification"] = {};
  if (tracking?.verification?.googleSiteVerification?.trim()) {
    verification.google = tracking.verification.googleSiteVerification.trim();
  }
  if (tracking?.verification?.bingSiteVerification?.trim()) {
    verification.other = {
      "msvalidate.01": tracking.verification.bingSiteVerification.trim(),
    };
  }

  return {
    metadataBase: new URL(siteUrl),
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical,
    },
    robots: {
      index: !noIndex,
      follow: !noFollow,
      noarchive: Boolean(seo.robotsNoArchive),
      nosnippet: Boolean(seo.robotsNoSnippet),
      googleBot: {
        index: !noIndex,
        follow: !noFollow,
        noarchive: Boolean(seo.robotsNoArchive),
        nosnippet: Boolean(seo.robotsNoSnippet),
        "max-image-preview": seo.robotsMaxImagePreview || "large",
      },
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: ogUrl,
      siteName: globalSettings.brandName || "Flexettle",
      type: ogType === "article" ? "article" : "website",
      images: [
        {
          url: ogImageAbs,
          alt: seo.ogImageAlt || ogTitle,
        },
      ],
      ...(ogType === "article" && input.publishedTime
        ? {
            publishedTime: input.publishedTime,
            modifiedTime: input.modifiedTime || input.publishedTime,
            authors: input.authors,
          }
        : {}),
    },
    twitter: {
      card: twitterCard,
      title: twitterTitle,
      description: twitterDescription,
      images: [twitterImageAbs],
    },
    ...(Object.keys(verification).length > 0 ? { verification } : {}),
  };
}

export function buildMetadataFromPageRecord(
  page: PageRecord,
  globalSettings: SiteGlobalSettings,
  tracking?: TrackingSettings,
  options?: { forceNoIndex?: boolean }
): Metadata {
  return buildPageMetadata(
    {
      slugPath: page.slug,
      fallbackTitle: `${page.title} ${globalSettings.defaultMetaTitleSuffix || "| Flexettle"}`.trim(),
      fallbackDescription:
        page.content.intro || globalSettings.defaultMetaDescription,
      seo: page.seo,
      forceNoIndex: options?.forceNoIndex,
    },
    globalSettings,
    tracking
  );
}

export function buildMetadataFromBlogPost(
  post: BlogPost,
  globalSettings: SiteGlobalSettings,
  tracking?: TrackingSettings,
  options?: { forceNoIndex?: boolean }
): Metadata {
  const mergedSeo: Partial<SeoConfig> = {
    ...(post.seo ?? {}),
    metaTitle: post.seo?.metaTitle || post.metaTitle || `${post.title} | Flexettle`,
    metaDescription: post.seo?.metaDescription || post.metaDescription || post.excerpt,
    ogType: post.seo?.ogType || "article",
    ogImage: post.seo?.ogImage || post.coverImage || globalSettings.defaultOgImage,
    ogImageAlt: post.seo?.ogImageAlt || post.featuredImageAlt || post.title,
  };

  return buildPageMetadata(
    {
      slugPath: `/blogs/${post.slug}`,
      fallbackTitle: `${post.title} | Flexettle`,
      fallbackDescription: post.excerpt,
      fallbackImage: post.coverImage,
      seo: mergedSeo,
      forceNoIndex: options?.forceNoIndex,
      publishedTime: post.publishedAt || `${post.publishDate}T09:00:00.000Z`,
      modifiedTime: post.updatedAt,
      authors: post.author ? [post.author] : undefined,
    },
    globalSettings,
    tracking
  );
}

export function isPageIndexable(
  page: Pick<PageRecord, "status" | "sitemapInclude" | "seo">,
  globalSettings: SiteGlobalSettings
): boolean {
  if (globalSettings.discourageSearchEngines) return false;
  if (page.status !== "published") return false;
  if (!page.sitemapInclude) return false;
  if (page.seo?.robotsIndex === "noindex") return false;
  return true;
}

export function isBlogIndexable(
  post: Pick<BlogPost, "status" | "scheduledAt" | "sitemapInclude" | "seo">,
  globalSettings: SiteGlobalSettings
): boolean {
  if (globalSettings.discourageSearchEngines) return false;
  if (post.sitemapInclude === false) return false;
  if (post.seo?.robotsIndex === "noindex") return false;
  if (post.status === "published") return true;
  if (post.status === "scheduled" && post.scheduledAt) {
    return Date.parse(post.scheduledAt) <= Date.now();
  }
  return false;
}

export function renderRobotsTxt(
  robots: RobotsTxtSettings,
  globalSettings: SiteGlobalSettings
): string {
  const siteUrl = resolveSiteUrl(globalSettings);
  const lines: string[] = [];

  if (globalSettings.discourageSearchEngines) {
    lines.push("User-Agent: *");
    lines.push("Disallow: /");
    return lines.join("\n") + "\n";
  }

  if (robots.mode === "raw" && robots.customRawRules.trim()) {
    lines.push(robots.customRawRules.trim());
  } else {
    const enabledCrawlers = robots.crawlers.filter((c) => c.enabled);
    for (const c of enabledCrawlers) {
      lines.push(`User-Agent: ${c.userAgent}`);
      for (const a of c.allow) {
        if (a.trim()) lines.push(`Allow: ${a.trim()}`);
      }
      for (const d of c.disallow) {
        if (d.trim()) lines.push(`Disallow: ${d.trim()}`);
      }
      lines.push("");
    }
    if (robots.customRawRules.trim()) {
      lines.push(robots.customRawRules.trim());
      lines.push("");
    }
  }

  if (robots.includeHost) {
    lines.push(`Host: ${siteUrl}`);
  }
  if (robots.includeSitemap) {
    lines.push(`Sitemap: ${siteUrl}/sitemap.xml`);
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
