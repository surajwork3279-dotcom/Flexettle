"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BLOG_CATEGORIES,
  slugify,
  type BlogPost,
  type BlogStatus,
} from "@/lib/cmsTypes";
import { BlogPostView } from "@/components/BlogPostView";
import { AdminImageDropzone } from "./AdminImageDropzone";
import { TipTapEditor } from "./TipTapEditor";

interface BlogEditorProps {
  initialBlog: BlogPost;
  isNew: boolean;
  onBack: () => void;
  onSaved: (saved: BlogPost) => void;
}

export function BlogEditor({
  initialBlog,
  isNew,
  onBack,
  onSaved,
}: BlogEditorProps) {
  const [draft, setDraft] = useState<BlogPost>(initialBlog);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [tagsInput, setTagsInput] = useState((initialBlog.tags || []).join(", "));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isDirty = isNew || JSON.stringify(draft) !== JSON.stringify(initialBlog);

  const handleSave = async () => {
    if (!draft.title.trim()) {
      setToast({ type: "error", text: "Blog title cannot be empty." });
      return;
    }
    const cleanSlug = slugify(draft.slug || draft.title);
    if (!cleanSlug) {
      setToast({ type: "error", text: "Please provide a valid URL slug." });
      return;
    }

    setSaving(true);
    setToast(null);
    try {
      const payload: BlogPost = {
        ...draft,
        title: draft.title.trim(),
        slug: cleanSlug,
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };

      const url = isNew
        ? "/api/admin/blogs"
        : `/api/admin/blogs/${encodeURIComponent(initialBlog.slug)}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        blog?: BlogPost;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.blog) {
        throw new Error(json.error || "Could not save blog post.");
      }

      setDraft(json.blog);
      setToast({
        type: "success",
        text:
          json.blog.status === "published"
            ? "Blog saved & published live!"
            : "Draft saved successfully.",
      });
      onSaved(json.blog);
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save blog post.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col pb-24">
      {/* Top Bar */}
      <div className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-gutter-lg lg:px-page-margin py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline"
          >
            <span className="material-symbols-outlined text-[16px]">
              arrow_back
            </span>
            <span>Back to All Blogs</span>
          </button>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Editor view mode"
              className="inline-flex rounded border border-light-outline-variant bg-light-surface p-0.5"
            >
              <button
                type="button"
                onClick={() => setMode("edit")}
                className={
                  mode === "edit"
                    ? "px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                    : "px-3 py-1 rounded text-light-on-surface-variant font-label text-label-md"
                }
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setMode("preview")}
                className={
                  mode === "preview"
                    ? "px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                    : "px-3 py-1 rounded text-light-on-surface-variant font-label text-label-md"
                }
              >
                Live Preview
              </button>
            </div>

            {!isNew && draft.status === "published" && (
              <Link
                href={`/blogs/${draft.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-md text-light-primary hover:border-light-primary"
              >
                <span>Live URL</span>
                <span className="material-symbols-outlined text-[15px]">
                  open_in_new
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {mode === "preview" ? (
        <BlogPostView
          post={{
            ...draft,
            tags: tagsInput
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
          }}
          isPreview
        />
      ) : (
        <div className="max-w-5xl mx-auto w-full px-gutter-lg lg:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
          {/* Status, Featured & Title */}
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(["published", "draft"] as BlogStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, status: st }))}
                    className={
                      draft.status === st
                        ? "px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-md capitalize"
                        : "px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface-variant font-label text-label-md capitalize"
                    }
                  >
                    {st}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 cursor-pointer font-label text-label-md text-light-on-surface">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, featured: e.target.checked }))
                  }
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span>Featured Post on /blogs</span>
              </label>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-light-on-surface">
                Blog Title
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setDraft((p) => ({
                    ...p,
                    title: val,
                    slug: slugTouched ? p.slug : slugify(val),
                  }));
                }}
                placeholder="Enter blog headline..."
                className="w-full font-headline text-headline-sm text-light-on-surface px-3 py-2 rounded border border-light-outline-variant focus:border-light-primary"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  URL Slug
                </span>
                <input
                  type="text"
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setDraft((p) => ({ ...p, slug: slugify(e.target.value) }));
                  }}
                  placeholder="my-blog-post"
                  className="font-mono text-body-sm px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:border-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Category
                </span>
                <select
                  value={draft.category}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, category: e.target.value }))
                  }
                  className="font-body text-body-sm px-3 py-2 rounded border border-light-outline-variant bg-light-surface focus:border-light-primary"
                >
                  {BLOG_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Author Name
                </span>
                <input
                  type="text"
                  value={draft.author}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, author: e.target.value }))
                  }
                  className="font-body text-body-sm px-3 py-2 rounded border border-light-outline-variant focus:border-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Publish Date
                </span>
                <input
                  type="date"
                  value={draft.publishDate}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, publishDate: e.target.value }))
                  }
                  className="font-body text-body-sm px-3 py-2 rounded border border-light-outline-variant focus:border-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Read Time
                </span>
                <input
                  type="text"
                  value={draft.readTime}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, readTime: e.target.value }))
                  }
                  placeholder="6 min read"
                  className="font-body text-body-sm px-3 py-2 rounded border border-light-outline-variant focus:border-light-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Excerpt / Short Summary
              </span>
              <textarea
                rows={2}
                value={draft.excerpt}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, excerpt: e.target.value }))
                }
                placeholder="Concise summary displayed on the /blogs directory card..."
                className="font-body text-body-sm px-3 py-2 rounded border border-light-outline-variant focus:border-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Tags (comma-separated)
              </span>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => {
                  setTagsInput(e.target.value);
                  setDraft((p) => ({
                    ...p,
                    tags: e.target.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  }));
                }}
                placeholder="Gurgaon, Office Leasing, Managed Offices"
                className="font-body text-body-sm px-3 py-2 rounded border border-light-outline-variant focus:border-light-primary"
              />
            </label>
          </div>

          {/* Cover Image Upload */}
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-headline text-title-md text-light-on-surface">
                Cover Image
              </span>
              {draft.coverImage && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({ ...p, coverImage: undefined }))
                  }
                  className="font-label text-label-md text-light-error hover:underline"
                >
                  Remove Cover
                </button>
              )}
            </div>

            {draft.coverImage && (
              <div className="border border-light-outline-variant rounded-xl overflow-hidden">
                <img
                  src={draft.coverImage}
                  alt={draft.title || "Blog cover preview"}
                  className="w-full h-64 object-cover"
                />
              </div>
            )}

            <AdminImageDropzone
              folder="blogs"
              compact
              label="Drag & drop a cover image, or click to upload (auto-WebP)"
              onUploaded={(items) => {
                if (items[0]) {
                  setDraft((p) => ({ ...p, coverImage: items[0].url }));
                  setToast({
                    type: "success",
                    text: "Cover image converted to WebP and attached.",
                  });
                }
              }}
              onError={(msg) => setToast({ type: "error", text: msg })}
            />
          </div>

          {/* Rich Content Editor */}
          <div className="flex flex-col gap-2">
            <span className="font-headline text-title-md text-light-on-surface">
              Article Content
            </span>
            <TipTapEditor
              value={draft.contentHtml}
              onChange={(html) =>
                setDraft((p) => ({ ...p, contentHtml: html }))
              }
              onError={(msg) => setToast({ type: "error", text: msg })}
            />
          </div>

          {/* Optional FAQs CRUD */}
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-headline text-title-md text-light-on-surface">
                Article FAQs ({draft.faqs?.length ?? 0})
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    faqs: [
                      ...(p.faqs ?? []),
                      { question: "", answer: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-primary text-light-primary hover:bg-light-primary-container font-label text-label-md"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Add FAQ</span>
              </button>
            </div>

            {(draft.faqs ?? []).map((faq, idx) => (
              <div
                key={idx}
                className="border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-2 bg-light-surface-container-low"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((p) => {
                        const next = [...(p.faqs ?? [])];
                        next[idx] = { ...next[idx], question: val };
                        return { ...p, faqs: next };
                      });
                    }}
                    placeholder="FAQ Question"
                    className="flex-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface font-title text-body-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        faqs: (p.faqs ?? []).filter((_, i) => i !== idx),
                      }))
                    }
                    className="p-1.5 text-light-error hover:bg-light-error-container rounded"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      delete
                    </span>
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraft((p) => {
                      const next = [...(p.faqs ?? [])];
                      next[idx] = { ...next[idx], answer: val };
                      return { ...p, faqs: next };
                    });
                  }}
                  placeholder="FAQ Answer"
                  className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface font-body text-body-sm"
                />
              </div>
            ))}
          </div>

          {/* SEO Settings */}
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <span className="font-headline text-title-md text-light-on-surface">
              SEO Metadata (Optional)
            </span>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Meta Title
              </span>
              <input
                type="text"
                value={draft.metaTitle || ""}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, metaTitle: e.target.value }))
                }
                placeholder="Defaults to Blog Title | Flexettle"
                className="font-body text-body-sm px-3 py-2 rounded border border-light-outline-variant focus:border-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Meta Description
              </span>
              <textarea
                rows={2}
                value={draft.metaDescription || ""}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, metaDescription: e.target.value }))
                }
                placeholder="Defaults to Excerpt"
                className="font-body text-body-sm px-3 py-2 rounded border border-light-outline-variant focus:border-light-primary"
              />
            </label>
          </div>
        </div>
      )}

      {/* Sticky Save Bar */}
      {(isDirty || toast) && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl bg-light-surface border border-light-outline-variant rounded-xl shadow-lg px-gutter-lg py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {toast ? (
              <span
                role="status"
                className={`px-3 py-1 rounded-full font-label text-label-md ${
                  toast.type === "error"
                    ? "bg-light-error-container text-light-on-error-container"
                    : "bg-light-primary-container text-light-on-primary-container"
                }`}
              >
                {toast.text}
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface">
                <span className="w-2 h-2 rounded-full bg-light-primary" />
                <span>
                  {isNew ? "New blog post draft" : "Unsaved blog changes"}
                </span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isDirty && (
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setDraft(initialBlog);
                  setTagsInput((initialBlog.tags || []).join(", "));
                  setToast(null);
                }}
                className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary font-label text-label-lg"
              >
                Discard Changes
              </button>
            )}
            <button
              type="button"
              disabled={saving || !isDirty}
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover disabled:opacity-50 font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-[18px]">
                {saving ? "hourglass_top" : "publish"}
              </span>
              <span>
                {saving ? "Saving..." : "Save & Publish Changes"}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
