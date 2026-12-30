"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  BLOG_CATEGORIES,
  createDefaultSeo,
  formatDisplayDate,
  type BlogPost,
  type PermissionCapability,
  type SiteGlobalSettings,
  type TaxonomyTerm,
} from "@/lib/cmsTypes";
import { BlogEditor } from "./BlogEditor";

interface AdminBlogsManagerProps {
  blogs: BlogPost[];
  capabilities: Set<PermissionCapability>;
  siteGlobal: SiteGlobalSettings;
  onRefresh: () => Promise<void>;
}

function createEmptyBlog(): BlogPost {
  const today = new Date().toISOString().slice(0, 10);
  return {
    slug: "",
    title: "",
    excerpt: "",
    contentHtml: "<p>Start writing your Flexettle real estate guide here...</p>",
    coverImage: "/images/hero-cyber-city.webp",
    featuredImageAlt: "",
    featuredImageCaption: "",
    author: "Flexettle Advisory Desk",
    category: BLOG_CATEGORIES[0],
    categories: [BLOG_CATEGORIES[0]],
    tags: ["Gurugram", "Corporate Real Estate"],
    readTime: "6 min read",
    publishDate: today,
    scheduledAt: null,
    status: "draft",
    featured: false,
    metaTitle: "",
    metaDescription: "",
    seo: createDefaultSeo("", "", "/blogs/new-post", "article"),
    schemas: [],
    disableAutoSchema: false,
    faqs: [],
    updatedAt: new Date().toISOString(),
  };
}

export function AdminBlogsManager({
  blogs,
  capabilities,
  siteGlobal,
  onRefresh,
}: AdminBlogsManagerProps) {
  const [subTab, setSubTab] = useState<"posts" | "taxonomies">("posts");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<{
    blog: BlogPost;
    isNew: boolean;
  } | null>(null);
  const [taxonomies, setTaxonomies] = useState<TaxonomyTerm[]>([]);
  const [newTermKind, setNewTermKind] = useState<"category" | "tag">("category");
  const [newTermName, setNewTermName] = useState("");

  const canDelete = capabilities.has("blogs.delete");

  const loadTaxonomies = useCallback(async () => {
    const res = await fetch("/api/admin/taxonomies", { cache: "no-store" });
    if (res.ok) {
      const j = (await res.json()) as { taxonomies?: TaxonomyTerm[] };
      setTaxonomies(j.taxonomies || []);
    }
  }, []);

  useEffect(() => {
    void loadTaxonomies();
  }, [loadTaxonomies]);

  if (editing) {
    return (
      <BlogEditor
        initialBlog={editing.blog}
        isNew={editing.isNew}
        capabilities={capabilities}
        siteGlobal={siteGlobal}
        onBack={() => setEditing(null)}
        onSaved={async (saved) => {
          await onRefresh();
          setEditing({ blog: saved, isNew: false });
        }}
      />
    );
  }

  const filtered = blogs.filter((b) => {
    if (statusFilter !== "all" && b.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      b.title.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.slug.toLowerCase().includes(q)
    );
  });

  const handleDelete = async (post: BlogPost) => {
    if (!window.confirm(`Delete blog post "${post.title}"?`)) return;
    await fetch(`/api/admin/blogs/${encodeURIComponent(post.slug)}`, {
      method: "DELETE",
    });
    await onRefresh();
  };

  const addTaxonomy = async () => {
    if (!newTermName.trim()) return;
    const res = await fetch("/api/admin/taxonomies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: newTermKind, name: newTermName }),
    });
    if (res.ok) {
      setNewTermName("");
      await loadTaxonomies();
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Blog Management ({blogs.length})
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Manage Draft, Published, Scheduled, and Unpublished posts with
            independent SEO, auto BlogPosting schema, and Categories/Tags.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ blog: createEmptyBlog(), isNew: true })}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-md"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>New Blog Post</span>
        </button>
      </div>

      <div className="flex gap-1 border-b border-light-outline-variant">
        <button
          type="button"
          onClick={() => setSubTab("posts")}
          className={`px-4 py-2.5 font-label text-label-md border-b-2 ${
            subTab === "posts"
              ? "border-light-primary text-light-primary"
              : "border-transparent text-light-on-surface-variant"
          }`}
        >
          All Posts ({blogs.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("taxonomies")}
          className={`px-4 py-2.5 font-label text-label-md border-b-2 ${
            subTab === "taxonomies"
              ? "border-light-primary text-light-primary"
              : "border-transparent text-light-on-surface-variant"
          }`}
        >
          Categories &amp; Tags ({taxonomies.length})
        </button>
      </div>

      {subTab === "posts" ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search blog titles, categories, or slugs..."
              className="flex-1 min-w-[220px] px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm"
            />
            {["all", "published", "draft", "scheduled", "unpublished"].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-full font-label text-label-sm capitalize ${
                    statusFilter === st
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface border border-light-outline-variant"
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          <div className="flex flex-col gap-3">
            {filtered.map((post) => (
              <div
                key={post.slug}
                className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  {post.coverImage && (
                    <img
                      src={post.coverImage}
                      alt={post.featuredImageAlt || post.title}
                      className="w-24 h-16 rounded-md object-cover border border-light-outline-variant shrink-0"
                    />
                  )}
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-[11px] capitalize ${
                          post.status === "published"
                            ? "bg-light-primary-container text-light-on-primary-container"
                            : post.status === "scheduled"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-light-surface-container text-light-on-surface-variant"
                        }`}
                      >
                        {post.status}
                      </span>
                      <span className="font-label text-[11px] text-light-primary">
                        {post.category}
                      </span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant">
                        {formatDisplayDate(post.publishDate)}
                      </span>
                    </div>
                    <h3 className="font-headline text-title-md text-light-on-surface truncate">
                      {post.title}
                    </h3>
                    <span className="font-mono text-[11px] text-light-on-surface-variant">
                      /blogs/{post.slug}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditing({ blog: post, isNew: false })}
                    className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    Edit
                  </button>
                  <Link
                    href={`/blogs/${post.slug}${post.status === "published" ? "" : "?preview=1"}`}
                    target="_blank"
                    className="px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-sm"
                  >
                    Preview
                  </Link>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => void handleDelete(post)}
                      className="px-3 py-1.5 rounded border border-light-error/30 text-light-error font-label text-label-sm"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-wrap items-center gap-3">
            <select
              value={newTermKind}
              onChange={(e) =>
                setNewTermKind(e.target.value as "category" | "tag")
              }
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            >
              <option value="category">Category</option>
              <option value="tag">Tag</option>
            </select>
            <input
              type="text"
              value={newTermName}
              onChange={(e) => setNewTermName(e.target.value)}
              placeholder="New category or tag name"
              className="flex-1 min-w-[200px] px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
            <button
              type="button"
              onClick={() => void addTaxonomy()}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Add Term
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(["category", "tag"] as const).map((kind) => (
              <div
                key={kind}
                className="rounded-lg bg-light-surface border border-light-outline-variant p-4 flex flex-col gap-2"
              >
                <h3 className="font-headline text-title-md capitalize">
                  {kind === "category" ? "Categories" : "Tags"}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {taxonomies
                    .filter((t) => t.kind === kind)
                    .map((term) => (
                      <span
                        key={term.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm"
                      >
                        <span>{term.name}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(
                              `/api/admin/taxonomies?id=${encodeURIComponent(term.id)}`,
                              { method: "DELETE" }
                            );
                            await loadTaxonomies();
                          }}
                          className="text-light-error"
                          aria-label={`Remove ${term.name}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
