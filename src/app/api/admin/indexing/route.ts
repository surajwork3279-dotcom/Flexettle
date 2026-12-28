import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import {
  revalidateAllPublicPaths,
  revalidateBlogPaths,
  revalidatePagePaths,
} from "@/lib/cmsStore";
import type {
  RobotsFollow,
  RobotsIndex,
  SitemapChangeFreq,
} from "@/lib/cmsTypes";
import {
  getAllSettings,
  getPageById,
  listBlogs,
  listPages,
  recordAuditLog,
  saveBlog,
  saveSetting,
  upsertPage,
} from "@/lib/db/repositories";
import { isBlogIndexable, isPageIndexable } from "@/lib/seo/metadata";

export async function GET() {
  const auth = await requirePermission("technical_seo.read");
  if (!auth.ok) return auth.response;

  const [settings, pages, blogs] = await Promise.all([
    getAllSettings(),
    listPages(),
    listBlogs({ includeDrafts: true }),
  ]);

  const items = [
    ...pages.map((p) => {
      const inSitemap = isPageIndexable(p, settings.site_global);
      let exclusionReason = "";
      if (settings.site_global.discourageSearchEngines) {
        exclusionReason = "Global Noindex";
      } else if (p.status !== "published") {
        exclusionReason = p.status === "draft" ? "Draft" : "Unpublished";
      } else if (p.seo?.robotsIndex === "noindex") {
        exclusionReason = "Noindex";
      } else if (!p.sitemapInclude) {
        exclusionReason = "Manually Excluded";
      }
      return {
        kind: "page" as const,
        id: p.id,
        title: p.title,
        path: p.slug,
        status: p.status,
        robotsIndex: p.seo?.robotsIndex || "index",
        robotsFollow: p.seo?.robotsFollow || "follow",
        autoCanonical: p.seo?.autoCanonical !== false,
        canonicalUrl: p.seo?.canonicalUrl || "",
        sitemapInclude: p.sitemapInclude,
        sitemapPriority: p.sitemapPriority,
        sitemapChangeFreq: p.sitemapChangeFreq,
        inSitemap,
        exclusionReason,
      };
    }),
    ...blogs.map((b) => {
      const inSitemap = isBlogIndexable(b, settings.site_global);
      let exclusionReason = "";
      if (settings.site_global.discourageSearchEngines) {
        exclusionReason = "Global Noindex";
      } else if (b.status === "draft") {
        exclusionReason = "Draft";
      } else if (b.status === "unpublished") {
        exclusionReason = "Unpublished";
      } else if (
        b.status === "scheduled" &&
        (!b.scheduledAt || Date.parse(b.scheduledAt) > Date.now())
      ) {
        exclusionReason = "Scheduled";
      } else if (b.seo?.robotsIndex === "noindex") {
        exclusionReason = "Noindex";
      } else if (b.sitemapInclude === false) {
        exclusionReason = "Manually Excluded";
      }
      return {
        kind: "blog" as const,
        id: b.slug,
        title: b.title,
        path: `/blogs/${b.slug}`,
        status: b.status,
        robotsIndex: b.seo?.robotsIndex || "index",
        robotsFollow: b.seo?.robotsFollow || "follow",
        autoCanonical: b.seo?.autoCanonical !== false,
        canonicalUrl: b.seo?.canonicalUrl || "",
        sitemapInclude: b.sitemapInclude !== false,
        sitemapPriority: b.sitemapPriority ?? 0.7,
        sitemapChangeFreq: b.sitemapChangeFreq ?? "monthly",
        inSitemap,
        exclusionReason,
      };
    }),
  ];

  return NextResponse.json({
    ok: true,
    discourageSearchEngines: settings.site_global.discourageSearchEngines,
    items,
  });
}

export async function PUT(request: Request) {
  const auth = await requirePermission("technical_seo.write");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      discourageSearchEngines?: boolean;
      updateItem?: {
        kind: "page" | "blog";
        id: string;
        robotsIndex?: RobotsIndex;
        robotsFollow?: RobotsFollow;
        sitemapInclude?: boolean;
        sitemapPriority?: number;
        sitemapChangeFreq?: SitemapChangeFreq;
      };
    };

    if (typeof body.discourageSearchEngines === "boolean") {
      const current = (await getAllSettings()).site_global;
      await saveSetting(
        "site_global",
        {
          ...current,
          discourageSearchEngines: body.discourageSearchEngines,
        },
        auth.username
      );
      await recordAuditLog({
        userId: auth.user.id,
        username: auth.username,
        role: auth.role,
        action: "indexing.global_toggle",
        entityType: "settings",
        entityId: "site_global",
        details: { discourageSearchEngines: body.discourageSearchEngines },
      });
      revalidateAllPublicPaths();
    }

    if (body.updateItem) {
      const u = body.updateItem;
      if (u.kind === "page") {
        const page = await getPageById(u.id);
        if (!page) {
          return NextResponse.json(
            { ok: false, error: "Page not found." },
            { status: 404 }
          );
        }
        await upsertPage({
          ...page,
          seo: {
            ...page.seo,
            robotsIndex: u.robotsIndex ?? page.seo.robotsIndex,
            robotsFollow: u.robotsFollow ?? page.seo.robotsFollow,
          },
          sitemapInclude: u.sitemapInclude ?? page.sitemapInclude,
          sitemapPriority: u.sitemapPriority ?? page.sitemapPriority,
          sitemapChangeFreq: u.sitemapChangeFreq ?? page.sitemapChangeFreq,
          updatedBy: auth.username,
        });
        revalidatePagePaths(page.slug);
      } else {
        const blogs = await listBlogs({ includeDrafts: true });
        const blog = blogs.find((b) => b.slug === u.id);
        if (!blog) {
          return NextResponse.json(
            { ok: false, error: "Blog not found." },
            { status: 404 }
          );
        }
        await saveBlog(
          {
            ...blog,
            seo: {
              ...(blog.seo ?? {
                metaTitle: blog.metaTitle || blog.title,
                metaDescription: blog.metaDescription || blog.excerpt,
                autoCanonical: true,
                canonicalUrl: "",
                robotsIndex: "index",
                robotsFollow: "follow",
                ogTitle: blog.title,
                ogDescription: blog.excerpt,
                ogImage: blog.coverImage || "",
                ogUrl: "",
                ogType: "article",
                twitterCard: "summary_large_image",
                twitterTitle: blog.title,
                twitterDescription: blog.excerpt,
                twitterImage: blog.coverImage || "",
              }),
              robotsIndex: u.robotsIndex ?? blog.seo?.robotsIndex ?? "index",
              robotsFollow: u.robotsFollow ?? blog.seo?.robotsFollow ?? "follow",
            },
            sitemapInclude: u.sitemapInclude ?? blog.sitemapInclude ?? true,
            sitemapPriority: u.sitemapPriority ?? blog.sitemapPriority ?? 0.7,
            sitemapChangeFreq:
              u.sitemapChangeFreq ?? blog.sitemapChangeFreq ?? "monthly",
          },
          blog.slug
        );
        revalidateBlogPaths(blog.slug);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to update indexing.",
      },
      { status: 500 }
    );
  }
}
