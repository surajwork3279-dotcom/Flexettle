import type { Metadata } from "next";
import { getLiveBlogs } from "@/lib/cmsStore";
import { BlogsCatalog } from "@/components/BlogsCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Flexettle Journal — Corporate Real Estate Insights | Gurugram",
  description:
    "Explore Gurugram office leasing benchmarks, managed office comparisons, corporate housing strategies, and real estate investment guides from Flexettle.",
};

export default async function BlogsPage() {
  const posts = await getLiveBlogs({ includeDrafts: false });
  return <BlogsCatalog posts={posts} />;
}
