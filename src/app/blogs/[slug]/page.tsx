import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostView } from "@/components/BlogPostView";
import { getLiveBlogBySlug } from "@/lib/cmsStore";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getLiveBlogBySlug(slug, { includeDrafts: false });
  if (!post) return { title: "Blog Post Not Found | Flexettle" };
  return {
    title: post.metaTitle || `${post.title} | Flexettle`,
    description: post.metaDescription || post.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getLiveBlogBySlug(slug, { includeDrafts: false });
  if (!post) notFound();

  return (
    <main id="top" className="flex-1 flex flex-col">
      <BlogPostView post={post} />
    </main>
  );
}
