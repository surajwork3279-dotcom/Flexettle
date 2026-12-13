import type { Metadata } from "next";
import Link from "next/link";
import { getLiveBlogs } from "@/lib/cmsStore";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Corporate Real Estate Insights & Blogs | Flexettle Gurgaon",
  description:
    "Explore Gurgaon office leasing benchmarks, managed office comparisons, corporate housing strategies, and real estate investment guides from Flexettle.",
};

export default async function BlogsPage() {
  const posts = await getLiveBlogs({ includeDrafts: false });
  const featured = posts.find((p) => p.featured) ?? posts[0];
  const others = featured
    ? posts.filter((p) => p.slug !== featured.slug)
    : posts;

  return (
    <main id="top" className="flex-1">
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
            Market Intelligence · Gurgaon &amp; Delhi NCR
          </span>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface">
            Our Blogs
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
            Explore corporate real estate, flexible workspace strategy, and
            asset monetization insights from Gurgaon industry advisors.
          </p>
        </div>
      </section>

      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
          {featured && (
            <Link
              href={`/blogs/${featured.slug}`}
              className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-colors duration-state-change"
            >
              {featured.coverImage && (
                <div className="lg:col-span-5">
                  <img
                    src={featured.coverImage}
                    alt={featured.title}
                    className="w-full h-64 lg:h-full object-cover"
                  />
                </div>
              )}
              <div
                className={`${
                  featured.coverImage ? "lg:col-span-7" : "lg:col-span-12"
                } p-gutter-xl flex flex-col justify-between gap-gutter-md`}
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                      Featured · {featured.category}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {featured.readTime}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {featured.publishDate}
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {featured.title}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {featured.excerpt}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary">
                  <span>Read Full Article</span>
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </span>
              </div>
            </Link>
          )}

          {others.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {others.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blogs/${post.slug}`}
                  className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-state-change"
                >
                  <div>
                    {post.coverImage && (
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-48 object-cover border-b border-light-outline-variant"
                      />
                    )}
                    <div className="p-gutter-lg flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-light-primary">
                          {post.category}
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          {post.readTime}
                        </span>
                      </div>
                      <h3 className="font-headline text-title-lg text-light-on-surface">
                        {post.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between">
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {post.publishDate}
                    </span>
                    <span className="inline-flex items-center gap-1 font-label text-label-md text-light-primary">
                      <span>Read</span>
                      <span
                        className="material-symbols-outlined text-[16px]"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
