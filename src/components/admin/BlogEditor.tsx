"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BLOG_CATEGORIES,
  createDefaultSeo,
  slugify,
  type BlogPost,
  type BlogStatus,
  type PermissionCapability,
  type SiteGlobalSettings,
  type TaxonomyTerm,
} from "@/lib/cmsTypes";
import { buildAutoBlogSchemas } from "@/lib/seo/schema-validator";
import { BlogPostView } from "@/components/BlogPostView";
import { MediaPickerModal } from "./MediaPickerModal";
import { OnPageSeoPanel } from "./OnPageSeoPanel";
import { RevisionHistoryPanel } from "./RevisionHistoryPanel";
import { SchemaEntityEditor } from "./SchemaEntityEditor";
import { TipTapEditor } from "./TipTapEditor";

interface BlogEditorProps {
  initialBlog: BlogPost;
  isNew: boolean;
  capabilities: Set<PermissionCapability>;
  siteGlobal: SiteGlobalSettings;
  onBack: () => void;
  onSaved: (saved: BlogPost) => void;
}

export function BlogEditor({
  initialBlog,
  isNew,
  capabilities,
  siteGlobal,
  onBack,
  onSaved,
}: BlogEditorProps) {
  const [draft, setDraft] = useState<BlogPost>(() => ({
    ...initialBlog,
    seo:
      initialBlog.seo ??
      createDefaultSeo(
        initialBlog.metaTitle || `${initialBlog.title} | Flexettle`,
        initialBlog.metaDescription || initialBlog.excerpt,
        `/blogs/${initialBlog.slug}`,
        "article",
        initialBlog.coverImage || siteGlobal.defaultOgImage
      ),
    schemas: initialBlog.schemas ?? [],
  }));
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [tab, setTab] = useState<
    "content" | "seo" | "schema" | "preview" | "revisions"
  >("content");
  const [tagsInput, setTagsInput] = useState((initialBlog.tags || []).join(", "));
  const [taxonomies, setTaxonomies] = useState<TaxonomyTerm[]>([]);
  const [coverPickerOpen, setCoverPickerOpen] = useState(false);
  const [slugRedirectPrompt, setSlugRedirectPrompt] = useState<{
    createRedirect: boolean;
    statusCode: 301 | 302;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/admin/taxonomies", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { taxonomies?: TaxonomyTerm[] }) => {
        if (j.taxonomies) setTaxonomies(j.taxonomies);
      })
      .catch(() => {});
  }, []);

  const categories = useMemo(() => {
    const names = new Set<string>(BLOG_CATEGORIES);
    for (const t of taxonomies) {
      if (t.kind === "category") names.add(t.name);
    }
    return Array.from(names);
  }, [taxonomies]);

  const autoSchemas = useMemo(
    () => buildAutoBlogSchemas(draft, siteGlobal),
    [draft, siteGlobal]
  );

  const canEditAdvancedSeo = capabilities.has("seo.write_advanced");
  const canEditSchema = capabilities.has("schema.write");
  const canEditCustomCode = capabilities.has("seo.custom_code");

  const commitSave = async (redirectOpts?: {
    createSlugRedirect?: boolean;
    redirectStatusCode?: 301 | 302;
  }) => {
    if (!draft.title.trim()) {
      setToast({ type: "error", text: "Blog title cannot be empty." });
      return;
    }
    const cleanSlug = slugify(draft.slug || draft.title);
    if (!cleanSlug) {
      setToast({ type: "error", text: "Please provide a valid URL slug." });
      return;
    }
    if (draft.status === "scheduled" && !draft.scheduledAt) {
      setToast({
        type: "error",
        text: "Please select a scheduled publish date & time.",
      });
      return;
    }

    setSaving(true);
    setToast(null);
    try {
      const payload = {
        ...draft,
        title: draft.title.trim(),
        slug: cleanSlug,
        metaTitle: draft.seo?.metaTitle || draft.metaTitle,
        metaDescription: draft.seo?.metaDescription || draft.metaDescription,
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        createSlugRedirect: redirectOpts?.createSlugRedirect,
        redirectStatusCode: redirectOpts?.redirectStatusCode,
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
      setSlugRedirectPrompt(null);
      setToast({
        type: "success",
        text:
          json.blog.status === "published"
            ? "Blog saved & published live!"
            : json.blog.status === "scheduled"
              ? `Scheduled for ${json.blog.scheduledAt}`
              : "Blog saved cleanly.",
      });
      onSaved(json.blog);
    } catch (e) {
      setToast({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to save blog post.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveClick = () => {
    const cleanSlug = slugify(draft.slug || draft.title);
    if (
      !isNew &&
      initialBlog.status === "published" &&
      cleanSlug !== initialBlog.slug
    ) {
      setSlugRedirectPrompt({ createRedirect: true, statusCode: 301 });
      return;
    }
    void commitSave();
  };

  return (
    <div className="flex flex-col gap-5 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-[16px]">
              arrow_back
            </span>
            <span>All Blogs</span>
          </button>
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {isNew ? "New Blog Post" : draft.title || "Edit Blog Post"}
            </h2>
            <span className="font-mono text-label-sm text-light-on-surface-variant">
              /blogs/{draft.slug || "untitled"} · {draft.status}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isNew && (
            <Link
              href={`/blogs/${draft.slug}${draft.status === "published" ? "" : "?preview=1"}`}
              target="_blank"
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary font-label text-label-sm"
            >
              <span>
                {draft.status === "published" ? "View Live" : "Preview Post"}
              </span>
              <span className="material-symbols-outlined text-[15px]">
                open_in_new
              </span>
            </Link>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveClick}
            className="px-5 py-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-md disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Blog Post"}
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`px-4 py-2.5 rounded-md text-body-sm ${
            toast.type === "success"
              ? "bg-light-primary-container text-light-on-primary-container"
              : "bg-light-error-container text-light-on-error-container"
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="flex flex-wrap gap-1 border-b border-light-outline-variant">
        {(
          [
            ["content", "Content & Publishing"],
            ["seo", "On-Page SEO & Social"],
            ["schema", "Schema (BlogPosting)"],
            ["preview", "Inline Preview"],
            ...(!isNew ? ([["revisions", "Revisions"]] as const) : []),
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2.5 font-label text-label-md border-b-2 ${
              tab === id
                ? "border-light-primary text-light-primary"
                : "border-transparent text-light-on-surface-variant"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "content" && (
        <div className="flex flex-col gap-5">
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="font-label text-label-sm">Blog Title *</span>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setDraft((prev) => ({
                    ...prev,
                    title,
                    slug: slugTouched ? prev.slug : slugify(title),
                  }));
                }}
                placeholder="Enter compelling article headline..."
                className="px-3.5 py-2.5 rounded border border-light-outline-variant text-body-md"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">URL Slug *</span>
              <input
                type="text"
                value={draft.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setDraft({ ...draft, slug: e.target.value });
                }}
                className="px-3 py-2 rounded border border-light-outline-variant font-mono text-body-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Status</span>
              <select
                value={draft.status}
                onChange={(e) =>
                  setDraft({ ...draft, status: e.target.value as BlogStatus })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published (Live)</option>
                <option value="scheduled">Scheduled (Future Publish)</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </label>

            {draft.status === "scheduled" && (
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-sm text-light-primary">
                  Scheduled Publish Date &amp; Time (Local / IST → stored ISO UTC)
                </span>
                <input
                  type="datetime-local"
                  value={
                    draft.scheduledAt
                      ? new Date(draft.scheduledAt).toISOString().slice(0, 16)
                      : ""
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraft({
                      ...draft,
                      scheduledAt: val ? new Date(val).toISOString() : null,
                    });
                  }}
                  className="px-3 py-2 rounded border border-light-primary bg-light-surface text-body-sm font-mono max-w-sm"
                />
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Primary Category</span>
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    category: e.target.value,
                    categories: [e.target.value],
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Author</span>
              <input
                type="text"
                value={draft.author}
                onChange={(e) => setDraft({ ...draft, author: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Publish Date</span>
              <input
                type="date"
                value={(draft.publishDate || "").slice(0, 10)}
                onChange={(e) =>
                  setDraft({ ...draft, publishDate: e.target.value })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">
                Update Date (Displayed &amp; Schema dateModified)
              </span>
              <input
                type="date"
                value={(draft.updatedAt || "").slice(0, 10)}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    updatedAt: e.target.value
                      ? `${e.target.value}T09:00:00.000Z`
                      : new Date().toISOString(),
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">
                Tags (comma-separated)
              </span>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Gurugram, Grade-A Offices, Japan Desk"
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </label>

            <div className="flex items-center gap-4 pt-5">
              <label className="inline-flex items-center gap-2 text-body-sm">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) =>
                    setDraft({ ...draft, featured: e.target.checked })
                  }
                />
                <span>Featured Post</span>
              </label>
              <input
                type="text"
                value={draft.readTime}
                onChange={(e) =>
                  setDraft({ ...draft, readTime: e.target.value })
                }
                placeholder="6 min read"
                className="w-28 px-2.5 py-1.5 rounded border border-light-outline-variant text-body-sm"
              />
            </div>

            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="font-label text-label-sm">Excerpt / Summary</span>
              <textarea
                rows={2}
                value={draft.excerpt}
                onChange={(e) =>
                  setDraft({ ...draft, excerpt: e.target.value })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </label>

            {/* Featured Image + ALT + Caption */}
            <div className="md:col-span-2 flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
              <span className="font-label text-label-sm">
                Featured Image, ALT Text &amp; Caption
              </span>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={draft.coverImage || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, coverImage: e.target.value })
                  }
                  placeholder="/images/hero-cyber-city.webp"
                  className="flex-1 px-3 py-2 rounded border border-light-outline-variant font-mono text-body-sm"
                />
                <button
                  type="button"
                  onClick={() => setCoverPickerOpen(true)}
                  className="px-3.5 py-2 rounded border border-light-primary text-light-primary font-label text-label-sm"
                >
                  Choose / Upload Image
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={draft.featuredImageAlt || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, featuredImageAlt: e.target.value })
                  }
                  placeholder="Featured Image ALT Text (recommended)"
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
                <input
                  type="text"
                  value={draft.featuredImageCaption || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, featuredImageCaption: e.target.value })
                  }
                  placeholder="Optional Image Caption"
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
            <span className="font-headline text-title-md">Rich Blog Body</span>
            <TipTapEditor
              value={draft.contentHtml}
              onChange={(contentHtml) => setDraft({ ...draft, contentHtml })}
            />
          </div>

          {/* FAQ Accordion Manager */}
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-headline text-title-md text-light-on-surface">
                  FAQ Accordion Items ({(draft.faqs || []).length})
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Every blog post renders an interactive FAQ accordion and auto-emits{" "}
                  <code>FAQPage</code> JSON-LD. Add post-specific questions below
                  (if left empty, default Flexettle advisory FAQs are shown).
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    faqs: [
                      ...(prev.faqs || []),
                      { question: "", answer: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-primary text-light-primary hover:bg-light-primary-container font-label text-label-sm shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">
                  add
                </span>
                <span>Add FAQ Item</span>
              </button>
            </div>

            {(draft.faqs || []).length === 0 ? (
              <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 font-body text-body-sm text-light-on-surface-variant">
                No custom FAQs added yet. Click <strong>Add FAQ Item</strong> to
                author custom questions for this post, or leave empty to display
                the default Flexettle FAQ accordion.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {(draft.faqs || []).map((faq, idx) => (
                  <div
                    key={idx}
                    className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-label-sm text-light-primary">
                        FAQ #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          aria-label={`Move FAQ ${idx + 1} up`}
                          onClick={() => {
                            setDraft((prev) => {
                              const next = [...(prev.faqs || [])];
                              if (idx <= 0) return prev;
                              [next[idx - 1], next[idx]] = [
                                next[idx],
                                next[idx - 1],
                              ];
                              return { ...prev, faqs: next };
                            });
                          }}
                          className="p-1 rounded border border-light-outline-variant bg-light-surface disabled:opacity-40 hover:border-light-primary"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            arrow_upward
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={idx === (draft.faqs || []).length - 1}
                          aria-label={`Move FAQ ${idx + 1} down`}
                          onClick={() => {
                            setDraft((prev) => {
                              const next = [...(prev.faqs || [])];
                              if (idx >= next.length - 1) return prev;
                              [next[idx + 1], next[idx]] = [
                                next[idx],
                                next[idx + 1],
                              ];
                              return { ...prev, faqs: next };
                            });
                          }}
                          className="p-1 rounded border border-light-outline-variant bg-light-surface disabled:opacity-40 hover:border-light-primary"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            arrow_downward
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove FAQ ${idx + 1}`}
                          onClick={() => {
                            setDraft((prev) => ({
                              ...prev,
                              faqs: (prev.faqs || []).filter(
                                (_, i) => i !== idx
                              ),
                            }));
                          }}
                          className="p-1 rounded border border-light-outline-variant bg-light-surface text-light-error hover:border-light-error"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const question = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          faqs: (prev.faqs || []).map((item, i) =>
                            i === idx ? { ...item, question } : item
                          ),
                        }));
                      }}
                      placeholder="Question (e.g., What lease lock-in terms are typical in Gurugram?)"
                      className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                    />
                    <textarea
                      rows={3}
                      value={faq.answer}
                      onChange={(e) => {
                        const answer = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          faqs: (prev.faqs || []).map((item, i) =>
                            i === idx ? { ...item, answer } : item
                          ),
                        }));
                      }}
                      placeholder="Clear, concise answer shown when the accordion item expands..."
                      className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "seo" && draft.seo && (
        <OnPageSeoPanel
          seo={draft.seo}
          onChange={(seo) => setDraft({ ...draft, seo })}
          slugPath={`/blogs/${draft.slug || "draft"}`}
          siteUrl={siteGlobal.siteUrl}
          canEditAdvanced={canEditAdvancedSeo}
          canEditCustomCode={canEditCustomCode}
          customHead={draft.seo.customHead || ""}
          customFooter={draft.seo.customFooter || ""}
          onChangeCustomHead={(customHead) =>
            setDraft({ ...draft, seo: { ...draft.seo!, customHead } })
          }
          onChangeCustomFooter={(customFooter) =>
            setDraft({ ...draft, seo: { ...draft.seo!, customFooter } })
          }
          imageAuditRows={
            draft.coverImage
              ? [
                  {
                    key: "featured_img",
                    label: "Featured Blog Cover Image",
                    src: draft.coverImage,
                    alt: draft.featuredImageAlt || "",
                    onChangeAlt: (val) =>
                      setDraft({ ...draft, featuredImageAlt: val }),
                  },
                ]
              : []
          }
        />
      )}

      {tab === "schema" && (
        <div className="flex flex-col gap-4">
          <label className="inline-flex items-center gap-2 font-body text-body-sm">
            <input
              type="checkbox"
              disabled={!canEditSchema}
              checked={!draft.disableAutoSchema}
              onChange={(e) =>
                setDraft({ ...draft, disableAutoSchema: !e.target.checked })
              }
            />
            <span>
              Auto-generate valid <code>BlogPosting</code>,{" "}
              <code>BreadcrumbList</code> &amp; <code>FAQPage</code> JSON-LD
              (automatically overridden if you add a custom schema of the same
              type)
            </span>
          </label>
          <SchemaEntityEditor
            schemas={draft.schemas || []}
            autoSchemas={autoSchemas}
            onChange={(schemas) => setDraft({ ...draft, schemas })}
            canEdit={canEditSchema}
            pageContext={{
              siteUrl: siteGlobal.siteUrl,
              pageTitle: draft.title,
              pageDescription: draft.excerpt,
              pagePath: `/blogs/${draft.slug}`,
              imageUrl: draft.coverImage,
            }}
          />
        </div>
      )}

      {tab === "preview" && (
        <div className="rounded-lg border border-light-outline-variant bg-light-surface overflow-hidden">
          <BlogPostView post={draft} isPreview />
        </div>
      )}

      {tab === "revisions" && !isNew && (
        <RevisionHistoryPanel
          entityType="blog"
          entityId={draft.slug}
          canRestore={
            capabilities.has("revisions.restore_all") ||
            capabilities.has("revisions.restore_content")
          }
        />
      )}

      <MediaPickerModal
        open={coverPickerOpen}
        onClose={() => setCoverPickerOpen(false)}
        onSelect={(a) =>
          setDraft({
            ...draft,
            coverImage: a.url,
            featuredImageAlt: a.altText || draft.featuredImageAlt,
            featuredImageCaption: a.caption || draft.featuredImageCaption,
          })
        }
      />

      {slugRedirectPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-lg w-full p-6 flex flex-col gap-4 shadow-ambient">
            <h3 className="font-headline text-title-lg">
              Published Blog URL Changed — Create 301 Redirect?
            </h3>
            <p className="text-body-sm text-light-on-surface-variant">
              Redirect <code>/blogs/{initialBlog.slug}</code> →{" "}
              <code>/blogs/{slugify(draft.slug || draft.title)}</code> to
              preserve search rankings.
            </p>
            <label className="inline-flex items-center gap-2 text-body-sm">
              <input
                type="checkbox"
                checked={slugRedirectPrompt.createRedirect}
                onChange={(e) =>
                  setSlugRedirectPrompt({
                    ...slugRedirectPrompt,
                    createRedirect: e.target.checked,
                  })
                }
              />
              <span>Create automatic redirect</span>
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSlugRedirectPrompt(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  void commitSave({
                    createSlugRedirect: slugRedirectPrompt.createRedirect,
                    redirectStatusCode: slugRedirectPrompt.statusCode,
                  })
                }
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-sm"
              >
                Save &amp; Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
