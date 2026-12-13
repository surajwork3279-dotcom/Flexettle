"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BLOG_CATEGORIES, type BlogPost, type BlogStatus } from "@/lib/cmsTypes";
import { BlogEditor } from "./BlogEditor";

interface AdminBlogsManagerProps {
  blogs: BlogPost[];
  onRefresh: () => Promise<void>;
}

function createBlankBlog(): BlogPost {
  const today = new Date().toISOString().slice(0, 10);
  return {
    slug: "",
    title: "",
    excerpt: "",
    contentHtml: "<p></p>",
    coverImage: undefined,
    author: "Flexettle Advisory Desk",
    category: BLOG_CATEGORIES[0],
    tags: ["Gurgaon", "Corporate Real Estate"],
    readTime: "5 min read",
    publishDate: today,
    status: "published",
    featured: false,
    metaTitle: "",
    metaDescription: "",
    faqs: [],
    updatedAt: new Date().toISOString(),
  };
}

export function AdminBlogsManager({
  blogs,
  onRefresh,
}: AdminBlogsManagerProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BlogStatus>("all");
  const [editing, setEditing] = useState<{
    blog: BlogPost;
    isNew: boolean;
  } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<BlogPost | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.slug.toLowerCase().includes(q)
      );
    });
  }, [blogs, search, statusFilter]);

  const handleDelete = async (post: BlogPost) => {
    setDeleting(true);
    setBanner(null);
    try {
      const res = await fetch(
        `/api/admin/blogs/${encodeURIComponent(post.slug)}`,
        { method: "DELETE" }
      );
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Failed to delete blog post.");
      }
      setConfirmDelete(null);
      await onRefresh();
      setBanner({
        type: "success",
        text: `Deleted blog "${post.title}" and synced live website.`,
      });
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    } finally {
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <BlogEditor
        initialBlog={editing.blog}
        isNew={editing.isNew}
        onBack={() => setEditing(null)}
        onSaved={async (saved) => {
          await onRefresh();
          setEditing({ blog: saved, isNew: false });
        }}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
            Editorial &amp; Insights CMS
          </span>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Manage Blogs ({blogs.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing({ blog: createBlankBlog(), isNew: true })
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>New Blog Post</span>
        </button>
      </div>

      {banner && (
        <div
          role="status"
          className={`px-4 py-3 rounded-lg font-body text-body-sm font-medium ${
            banner.type === "error"
              ? "bg-light-error-container text-light-on-error-container"
              : "bg-light-primary-container text-light-on-primary-container"
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="bg-light-surface border border-light-outline-variant rounded-xl p-gutter-md flex flex-wrap items-center gap-gutter-md">
        <div className="flex-1 min-w-[220px] relative">
          <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2">
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blog posts by title, category, or slug..."
            className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface focus:border-light-primary"
          />
        </div>

        <div className="inline-flex items-center gap-1.5">
          {(["all", "published", "draft"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={
                statusFilter === st
                  ? "px-3.5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md capitalize"
                  : "px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary font-label text-label-md capitalize"
              }
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Blog Rows */}
      <div className="flex flex-col gap-gutter-md">
        {filtered.map((post) => (
          <article
            key={post.slug}
            className="bg-light-surface border border-light-outline-variant rounded-xl p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
          >
            <div className="flex items-start gap-gutter-md min-w-0">
              {post.coverImage ? (
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="w-24 h-20 rounded-lg object-cover border border-light-outline-variant shrink-0"
                />
              ) : (
                <div className="w-24 h-20 rounded-lg border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant shrink-0">
                  <span className="material-symbols-outlined text-[24px]">
                    article
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={
                      post.status === "published"
                        ? "px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-[11px] uppercase"
                        : "px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-[11px] uppercase"
                    }
                  >
                    {post.status}
                  </span>
                  {post.featured && (
                    <span className="px-2 py-0.5 rounded-full border border-light-primary text-light-primary font-label text-[11px] uppercase">
                      Featured
                    </span>
                  )}
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {post.category}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    · {post.publishDate}
                  </span>
                </div>
                <h2 className="font-headline text-title-md text-light-on-surface truncate">
                  {post.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                  {post.excerpt}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing({ blog: post, isNew: false })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-label text-label-md"
              >
                <span className="material-symbols-outlined text-[16px]">
                  edit
                </span>
                <span>Edit</span>
              </button>

              {post.status === "published" && (
                <Link
                  href={`/blogs/${post.slug}`}
                  target="_blank"
                  title="View live blog post"
                  className="w-9 h-9 rounded border border-light-outline-variant bg-light-surface flex items-center justify-center text-light-on-surface-variant hover:border-light-primary hover:text-light-primary"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    open_in_new
                  </span>
                </Link>
              )}

              <button
                type="button"
                title={`Delete ${post.title}`}
                onClick={() => setConfirmDelete(post)}
                className="w-9 h-9 rounded border border-light-outline-variant bg-light-surface flex items-center justify-center text-light-error hover:border-light-error hover:bg-light-error-container"
              >
                <span className="material-symbols-outlined text-[17px]">
                  delete
                </span>
              </button>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
            No blog posts match your filter.
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-gutter-lg"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting)
              setConfirmDelete(null);
          }}
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-xl max-w-md w-full p-gutter-lg flex flex-col gap-gutter-md">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              Delete Blog Post?
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Are you sure you want to permanently delete{" "}
              <strong className="text-light-on-surface">
                {confirmDelete.title}
              </strong>
              ? This takes effect immediately on the live website.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-on-surface"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => handleDelete(confirmDelete)}
                className="px-4 py-2 rounded bg-light-error text-light-on-error font-label text-label-lg disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Blog"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
