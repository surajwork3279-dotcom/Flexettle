"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDisplayDate, type BlogPost } from "@/lib/cmsTypes";

export function BlogsCatalog({ posts }: { posts: BlogPost[] }) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }, [posts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== "all" && post.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, search, selectedCategory]);

  const isFiltered = search.trim() !== "" || selectedCategory !== "all";
  const featured =
    !isFiltered ? filtered.find((p) => p.featured) ?? filtered[0] : undefined;
  const gridPosts = featured
    ? filtered.filter((p) => p.slug !== featured.slug)
    : filtered;

  return (
    <main id="top" className="flex-1">
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
            Market Intelligence · Gurugram &amp; Delhi NCR
          </span>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface">
            Flexettle Journal
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
            Explore corporate real estate, flexible workspace strategy, and
            asset monetization insights from Gurugram industry advisors.
          </p>
        </div>
      </section>

      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
          {/* Interactive Search & Category Filter Bar */}
          <div className="bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="relative flex-1 max-w-md">
                <span
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search articles by topic, corridor, or keyword..."
                  aria-label="Search blog articles"
                  className="w-full pl-9 pr-3 py-2.5 rounded border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors duration-state-change"
                />
              </div>

              <div className="flex items-center gap-3">
                <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  Showing{" "}
                  <strong className="text-light-on-surface">
                    {filtered.length}
                  </strong>{" "}
                  {filtered.length === 1 ? "article" : "articles"}
                </span>
                {isFiltered && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setSelectedCategory("all");
                    }}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>

            <div
              role="group"
              aria-label="Filter articles by category"
              className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                aria-pressed={selectedCategory === "all"}
                onClick={() => setSelectedCategory("all")}
                className={
                  selectedCategory === "all"
                    ? "px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-md tabular-nums transition-colors duration-state-change"
                    : "px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary font-label text-label-md tabular-nums transition-colors duration-state-change"
                }
              >
                All ({posts.length})
              </button>
              {categories.map((cat) => {
                const active = selectedCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={
                      active
                        ? "px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-md tabular-nums transition-colors duration-state-change"
                        : "px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary font-label text-label-md tabular-nums transition-colors duration-state-change"
                    }
                  >
                    {cat.name} ({cat.count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Featured Article (when viewing unfiltered journal) */}
          {featured && (
            <Link
              href={`/blogs/${featured.slug}`}
              className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-colors duration-state-change"
            >
              {featured.coverImage && (
                <div className="lg:col-span-5">
                  <img
                    src={featured.coverImage}
                    alt={featured.title}
                    width={800}
                    height={540}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-64 lg:h-full object-cover"
                  />
                </div>
              )}
              <div
                className={`${
                  featured.coverImage ? "lg:col-span-7" : "lg:col-span-12"
                } p-6 lg:p-8 flex flex-col justify-between gap-gutter-md`}
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                      Featured · {featured.category}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {featured.readTime}
                    </span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                      {formatDisplayDate(featured.publishDate)}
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

          {/* Articles Grid */}
          {gridPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {gridPosts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blogs/${post.slug}`}
                  className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden flex flex-col justify-between transition-colors duration-state-change"
                >
                  <div>
                    {post.coverImage && (
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        width={640}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-48 object-cover border-b border-light-outline-variant"
                      />
                    )}
                    <div className="p-6 flex flex-col gap-2">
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
                  <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between">
                    <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                      {formatDisplayDate(post.publishDate)}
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
          ) : !featured ? (
            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-8 flex flex-col items-center text-center gap-gutter-md">
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  search_off
                </span>
              </div>
              <div className="flex flex-col gap-1 max-w-md">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  No matching articles found
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Try clearing your search keyword or switching to another
                  category.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("all");
                }}
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change"
              >
                Reset filters
              </button>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
