import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostView } from "@/components/BlogPostView";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { getAdminSession } from "@/lib/adminAuth";
import { getLiveBlogBySlug } from "@/lib/cmsStore";
import { isBlogPubliclyLive } from "@/lib/cmsTypes";
import { getAllSettings } from "@/lib/db/repositories";
import { buildMetadataFromBlogPost } from "@/lib/seo/metadata";
import { buildAutoBlogSchemas } from "@/lib/seo/schema-validator";

export const dynamic = "force-dynamic";

async function resolveBlogPost(slug: string, previewParam: boolean) {
  const post = await getLiveBlogBySlug(slug, { includeDrafts: true });
  if (!post) return { post: null, isPreview: false };
  if (isBlogPubliclyLive(post)) {
    return { post, isPreview: false };
  }
  if (previewParam) {
    const session = await getAdminSession();
    if (session) return { post, isPreview: true };
  }
  return { post: null, isPreview: false };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const [{ slug }, sp, settings] = await Promise.all([
    params,
    searchParams,
    getAllSettings(),
  ]);
  const { post, isPreview } = await resolveBlogPost(slug, sp?.preview === "1");
  if (!post) {
    return { title: "Blog Post Not Found | Flexettle", robots: { index: false, follow: false } };
  }
  return buildMetadataFromBlogPost(post, settings.site_global, settings.tracking, {
    forceNoIndex: isPreview,
  });
}

export default async function BlogDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const [{ slug }, sp, settings] = await Promise.all([
    params,
    searchParams,
    getAllSettings(),
  ]);
  const { post, isPreview } = await resolveBlogPost(slug, sp?.preview === "1");
  if (!post) notFound();

  const autoSchemas = buildAutoBlogSchemas(post, settings.site_global);

  return (
    <main id="top" className="flex-1 flex flex-col">
      <JsonLdScripts schemas={post.schemas} autoSchemas={autoSchemas} />
      {isPreview && (
        <div className="bg-light-primary text-light-on-primary px-5 py-2.5 text-center font-label text-label-md">
          Blog Preview Mode ({post.status.toUpperCase()}
          {post.scheduledAt ? ` · Scheduled ${post.scheduledAt}` : ""}) — Not visible publicly
        </div>
      )}
      <BlogPostView post={post} isPreview={isPreview} />
    </main>
  );
}
