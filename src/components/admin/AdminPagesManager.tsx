"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  normalizePagePath,
  slugify,
  type PageRecord,
  type PageStatus,
  type PermissionCapability,
  type SitemapChangeFreq,
} from "@/lib/cmsTypes";
import {
  OnPageSeoPanel,
  type PageImageAuditRow,
} from "./OnPageSeoPanel";
import { PageBuilderEditor } from "./PageBuilderEditor";
import { RevisionHistoryPanel } from "./RevisionHistoryPanel";
import { SchemaEntityEditor } from "./SchemaEntityEditor";

interface AdminPagesManagerProps {
  capabilities: Set<PermissionCapability>;
  initialPageId?: string | null;
  initialTab?: "content" | "seo" | "schema" | "settings" | "revisions";
  siteUrl: string;
}

export function AdminPagesManager({
  capabilities,
  initialPageId = null,
  initialTab = "content",
  siteUrl,
}: AdminPagesManagerProps) {
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const [editing, setEditing] = useState<PageRecord | null>(null);
  const [originalPage, setOriginalPage] = useState<PageRecord | null>(null);
  const [editorTab, setEditorTab] = useState<
    "content" | "seo" | "schema" | "settings" | "revisions"
  >(initialTab);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Create Page modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newParentId, setNewParentId] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newStatus, setNewStatus] = useState<PageStatus>("draft");

  // Slug-change redirect prompt modal
  const [slugRedirectModal, setSlugRedirectModal] = useState<{
    oldSlug: string;
    newSlug: string;
    createRedirect: boolean;
    statusCode: 301 | 302;
  } | null>(null);

  // Delete safeguard modal
  const [deleteTarget, setDeleteTarget] = useState<PageRecord | null>(null);
  const [deleteConfirmSlug, setDeleteConfirmSlug] = useState("");
  const [deleteRedirectTo, setDeleteRedirectTo] = useState("");

  const canWriteContent = capabilities.has("pages.write_content");
  const canDelete = capabilities.has("pages.delete");
  const canEditAdvancedSeo = capabilities.has("seo.write_advanced");
  const canEditSchema = capabilities.has("schema.write");
  const canEditCustomCode = capabilities.has("seo.custom_code");
  const canRestore =
    capabilities.has("revisions.restore_all") ||
    capabilities.has("revisions.restore_content") ||
    capabilities.has("revisions.restore_seo");

  const loadPages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/pages", { cache: "no-store" });
      const json = (await res.json()) as { pages?: PageRecord[] };
      const list = json.pages || [];
      setPages(list);
      if (initialPageId) {
        const found = list.find((p) => p.id === initialPageId);
        if (found) {
          setEditing(found);
          setOriginalPage(found);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [initialPageId]);

  useEffect(() => {
    void loadPages();
  }, [loadPages]);

  const pageMap = useMemo(
    () => new Map(pages.map((p) => [p.id, p])),
    [pages]
  );

  const filtered = useMemo(() => {
    return pages.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (typeFilter !== "all" && p.pageType !== typeFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
      );
    });
  }, [pages, search, statusFilter, typeFilter]);

  const handleCreatePage = async () => {
    const parent = pages.find((p) => p.id === newParentId);
    const baseSegment = slugify(newSlug || newTitle);
    const computedPath = parent
      ? normalizePagePath(`${parent.slug === "/" ? "" : parent.slug}/${baseSegment}`)
      : normalizePagePath(newSlug || `/${baseSegment}`);

    setSaving(true);
    setToast(null);
    try {
      const res = await fetch("/api/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          slug: computedPath,
          parentId: newParentId || null,
          status: newStatus,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        page?: PageRecord;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.page) {
        throw new Error(json.error || "Could not create page.");
      }
      setCreateOpen(false);
      setNewTitle("");
      setNewSlug("");
      setNewParentId("");
      await loadPages();
      setEditing(json.page);
      setOriginalPage(json.page);
      setEditorTab("content");
      setToast({ type: "success", text: `Created page "${json.page.title}".` });
    } catch (e) {
      setToast({
        type: "error",
        text: e instanceof Error ? e.message : "Failed to create page.",
      });
    } finally {
      setSaving(false);
    }
  };

  const commitSave = async (opts?: {
    createSlugRedirect?: boolean;
    redirectStatusCode?: 301 | 302;
  }) => {
    if (!editing) return;
    setSaving(true);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/pages/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editing,
          createSlugRedirect: opts?.createSlugRedirect,
          redirectStatusCode: opts?.redirectStatusCode,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        page?: PageRecord;
        redirect?: { sourcePath: string; targetUrl: string } | null;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.page) {
        throw new Error(json.error || "Could not save page.");
      }
      setEditing(json.page);
      setOriginalPage(json.page);
      setSlugRedirectModal(null);
      await loadPages();
      setToast({
        type: "success",
        text: json.redirect
          ? `Saved! Created ${opts?.redirectStatusCode || 301} redirect ${json.redirect.sourcePath} → ${json.redirect.targetUrl}.`
          : "Page changes saved & published live!",
      });
    } catch (e) {
      setToast({
        type: "error",
        text: e instanceof Error ? e.message : "Save failed.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveClick = () => {
    if (!editing || !originalPage) return;
    const oldSlug = normalizePagePath(originalPage.slug);
    const nextSlug = normalizePagePath(editing.slug);
    if (originalPage.status === "published" && oldSlug !== nextSlug) {
      setSlugRedirectModal({
        oldSlug,
        newSlug: nextSlug,
        createRedirect: true,
        statusCode: 301,
      });
      return;
    }
    void commitSave();
  };

  const handleDuplicate = async (page: PageRecord) => {
    const res = await fetch(`/api/admin/pages/${page.id}/duplicate`, {
      method: "POST",
    });
    const json = (await res.json()) as {
      ok?: boolean;
      page?: PageRecord;
      error?: string;
    };
    if (res.ok && json.ok && json.page) {
      await loadPages();
      setEditing(json.page);
      setOriginalPage(json.page);
      setToast({
        type: "success",
        text: `Duplicated into draft "${json.page.slug}".`,
      });
    } else {
      setToast({ type: "error", text: json.error || "Duplicate failed." });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    if (deleteConfirmSlug.trim() !== deleteTarget.slug) {
      setToast({
        type: "error",
        text: `Please type "${deleteTarget.slug}" exactly to confirm deletion.`,
      });
      return;
    }
    const qs = new URLSearchParams({ reassignChildren: "1" });
    if (deleteRedirectTo.trim()) qs.set("redirectTo", deleteRedirectTo.trim());
    const res = await fetch(
      `/api/admin/pages/${deleteTarget.id}?${qs.toString()}`,
      { method: "DELETE" }
    );
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (res.ok && json.ok) {
      setDeleteTarget(null);
      setDeleteConfirmSlug("");
      setDeleteRedirectTo("");
      if (editing?.id === deleteTarget.id) setEditing(null);
      await loadPages();
      setToast({
        type: "success",
        text: `Deleted page "${deleteTarget.slug}".`,
      });
    } else {
      setToast({ type: "error", text: json.error || "Delete failed." });
    }
  };

  // Build inline image ALT audit rows for the currently edited page
  const imageAuditRows = useMemo<PageImageAuditRow[]>(() => {
    if (!editing) return [];
    const rows: PageImageAuditRow[] = [];
    (editing.content.sections || []).forEach((sec, sIdx) => {
      if (sec.type === "banner" && sec.imageUrl) {
        rows.push({
          key: `${sec.id}_img`,
          label: `Section ${sIdx + 1} (Banner)`,
          src: sec.imageUrl,
          alt: sec.imageAlt || "",
          onChangeAlt: (val) => {
            const next = [...editing.content.sections];
            next[sIdx] = { ...sec, imageAlt: val };
            setEditing({ ...editing, content: { ...editing.content, sections: next } });
          },
        });
      } else if (sec.type === "text_image" && sec.imageUrl) {
        rows.push({
          key: `${sec.id}_img`,
          label: `Section ${sIdx + 1} (Text & Image)`,
          src: sec.imageUrl,
          alt: sec.imageAlt || "",
          onChangeAlt: (val) => {
            const next = [...editing.content.sections];
            next[sIdx] = { ...sec, imageAlt: val };
            setEditing({ ...editing, content: { ...editing.content, sections: next } });
          },
        });
      } else if (sec.type === "location_block") {
        sec.locations.forEach((loc, lIdx) => {
          if (loc.imageUrl) {
            rows.push({
              key: `${sec.id}_${loc.id}`,
              label: `Location: ${loc.name}`,
              src: loc.imageUrl,
              alt: loc.imageAlt || "",
              onChangeAlt: (val) => {
                const next = [...editing.content.sections];
                const locs = [...sec.locations];
                locs[lIdx] = { ...loc, imageAlt: val };
                next[sIdx] = { ...sec, locations: locs };
                setEditing({
                  ...editing,
                  content: { ...editing.content, sections: next },
                });
              },
            });
          }
        });
      }
    });
    return rows;
  }, [editing]);

  if (editing && originalPage) {
    const isDirty = JSON.stringify(editing) !== JSON.stringify(originalPage);
    return (
      <div className="flex flex-col gap-5 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setOriginalPage(null);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary font-label text-label-sm"
            >
              <span className="material-symbols-outlined text-[16px]">
                arrow_back
              </span>
              <span>All Pages</span>
            </button>
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                {editing.title}
              </h2>
              <span className="font-mono text-label-sm text-light-on-surface-variant">
                {editing.slug} · {editing.pageType} · {editing.status}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={
                editing.status === "published"
                  ? editing.slug
                  : `${editing.slug}?preview=1`
              }
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary font-label text-label-sm"
            >
              <span>
                {editing.status === "published" ? "View Live" : "Preview Draft"}
              </span>
              <span className="material-symbols-outlined text-[15px]">
                open_in_new
              </span>
            </Link>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-md disabled:opacity-60"
            >
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>

        {toast && (
          <div
            className={`px-4 py-2.5 rounded-md font-body text-body-sm ${
              toast.type === "success"
                ? "bg-light-primary-container text-light-on-primary-container"
                : "bg-light-error-container text-light-on-error-container"
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* Editor Sub-Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-light-outline-variant">
          {(
            [
              ["content", "Content & Page Builder"],
              ["seo", "On-Page SEO"],
              ["schema", `Schema (${editing.schemas.length})`],
              ["settings", "Page Settings & URL"],
              ["revisions", "Revisions"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setEditorTab(id)}
              className={`px-4 py-2.5 font-label text-label-md border-b-2 transition-colors ${
                editorTab === id
                  ? "border-light-primary text-light-primary"
                  : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {editorTab === "content" && (
          <div className="flex flex-col gap-5">
            <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Page Title</span>
                <input
                  type="text"
                  disabled={!canWriteContent}
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Hero Eyebrow</span>
                <input
                  type="text"
                  disabled={!canWriteContent}
                  value={editing.content.heroEyebrow || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      content: {
                        ...editing.content,
                        heroEyebrow: e.target.value,
                      },
                    })
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-sm">
                  Main Heading (H1)
                </span>
                <input
                  type="text"
                  disabled={!canWriteContent}
                  value={editing.content.h1 || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      content: { ...editing.content, h1: e.target.value },
                    })
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-sm">
                  Intro Paragraph
                </span>
                <textarea
                  rows={2}
                  disabled={!canWriteContent}
                  value={editing.content.intro || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      content: { ...editing.content, intro: e.target.value },
                    })
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
              </label>
            </div>

            <PageBuilderEditor
              sections={editing.content.sections || []}
              canEdit={canWriteContent}
              onChange={(sections) =>
                setEditing({
                  ...editing,
                  content: { ...editing.content, sections },
                })
              }
            />
          </div>
        )}

        {editorTab === "seo" && (
          <OnPageSeoPanel
            seo={editing.seo}
            onChange={(seo) => setEditing({ ...editing, seo })}
            slugPath={editing.slug}
            siteUrl={siteUrl}
            canEditAdvanced={canEditAdvancedSeo}
            canEditCustomCode={canEditCustomCode}
            customHead={editing.customHead}
            customFooter={editing.customFooter}
            onChangeCustomHead={(customHead) =>
              setEditing({ ...editing, customHead })
            }
            onChangeCustomFooter={(customFooter) =>
              setEditing({ ...editing, customFooter })
            }
            imageAuditRows={imageAuditRows}
          />
        )}

        {editorTab === "schema" && (
          <SchemaEntityEditor
            schemas={editing.schemas}
            onChange={(schemas) => setEditing({ ...editing, schemas })}
            canEdit={canEditSchema}
            pageContext={{
              siteUrl,
              pageTitle: editing.seo.metaTitle || editing.title,
              pageDescription:
                editing.seo.metaDescription || editing.content.intro || "",
              pagePath: editing.slug,
              imageUrl: editing.seo.ogImage,
            }}
          />
        )}

        {editorTab === "settings" && (
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">
                URL Slug / Permalink
              </span>
              <input
                type="text"
                disabled={!canWriteContent || editing.slug === "/"}
                value={editing.slug}
                onChange={(e) =>
                  setEditing({ ...editing, slug: e.target.value })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono disabled:opacity-60"
              />
              <span className="text-[11px] text-light-on-surface-variant">
                Changing a published URL automatically prompts for a 301/302 redirect.
              </span>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Page Status</span>
              <select
                disabled={!canWriteContent}
                value={editing.status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value as PageStatus,
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              >
                <option value="published">Published (Live)</option>
                <option value="draft">Draft (Preview Only)</option>
                <option value="unpublished">Unpublished (Hidden)</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Parent Page</span>
              <select
                disabled={!canWriteContent}
                value={editing.parentId || ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    parentId: e.target.value || null,
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              >
                <option value="">None (Top-Level Page)</option>
                {pages
                  .filter((p) => p.id !== editing.id)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.slug})
                    </option>
                  ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">
                  Sitemap Priority
                </span>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="1.0"
                  disabled={!canEditAdvancedSeo}
                  value={editing.sitemapPriority}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      sitemapPriority: Number(e.target.value) || 0.8,
                    })
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Change Freq</span>
                <select
                  disabled={!canEditAdvancedSeo}
                  value={editing.sitemapChangeFreq}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      sitemapChangeFreq: e.target.value as SitemapChangeFreq,
                    })
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                >
                  {["daily", "weekly", "monthly", "yearly"].map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="inline-flex items-center gap-2 text-body-sm md:col-span-2">
              <input
                type="checkbox"
                disabled={!canEditAdvancedSeo}
                checked={editing.sitemapInclude}
                onChange={(e) =>
                  setEditing({ ...editing, sitemapInclude: e.target.checked })
                }
              />
              <span>Include in /sitemap.xml (when published &amp; indexable)</span>
            </label>
          </div>
        )}

        {editorTab === "revisions" && (
          <RevisionHistoryPanel
            entityType="page"
            entityId={editing.id}
            canRestore={canRestore}
            onRestored={async () => {
              await loadPages();
              const res = await fetch(`/api/admin/pages/${editing.id}`);
              const j = (await res.json()) as { page?: PageRecord };
              if (j.page) {
                setEditing(j.page);
                setOriginalPage(j.page);
              }
            }}
          />
        )}

        {/* Sticky Unsaved Changes Bar */}
        {isDirty && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-light-on-surface text-light-on-primary px-5 py-3 rounded-lg shadow-ambient flex items-center gap-4">
            <span className="font-label text-label-md">
              Unsaved changes on {editing.slug}
            </span>
            <button
              type="button"
              onClick={() => setEditing(originalPage)}
              className="px-3 py-1.5 rounded border border-white/30 text-label-sm hover:bg-white/10"
            >
              Discard
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveClick}
              className="px-4 py-1.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-sm"
            >
              {saving ? "Saving..." : "Save & Publish"}
            </button>
          </div>
        )}

        {/* Published URL Slug-Change Automatic Redirect Prompt Modal */}
        {slugRedirectModal && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
          >
            <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-lg w-full p-6 flex flex-col gap-4 shadow-ambient">
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Published URL Changed — Create Redirect?
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                You are changing a published URL from{" "}
                <code className="text-light-on-surface">
                  {slugRedirectModal.oldSlug}
                </code>{" "}
                to{" "}
                <code className="text-light-primary">
                  {slugRedirectModal.newSlug}
                </code>
                . Creating an automatic 301 Permanent Redirect preserves search
                rankings and prevents 404 errors.
              </p>
              <label className="inline-flex items-center gap-2 text-body-sm">
                <input
                  type="checkbox"
                  checked={slugRedirectModal.createRedirect}
                  onChange={(e) =>
                    setSlugRedirectModal({
                      ...slugRedirectModal,
                      createRedirect: e.target.checked,
                    })
                  }
                />
                <span>Automatically create redirect</span>
              </label>
              {slugRedirectModal.createRedirect && (
                <select
                  value={slugRedirectModal.statusCode}
                  onChange={(e) =>
                    setSlugRedirectModal({
                      ...slugRedirectModal,
                      statusCode: Number(e.target.value) === 302 ? 302 : 301,
                    })
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                >
                  <option value={301}>301 Permanent Redirect (Recommended)</option>
                  <option value={302}>302 Temporary Redirect</option>
                </select>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSlugRedirectModal(null)}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    void commitSave({
                      createSlugRedirect: slugRedirectModal.createRedirect,
                      redirectStatusCode: slugRedirectModal.statusCode,
                    })
                  }
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                >
                  Confirm &amp; Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Page Management ({pages.length})
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Manage all system pages, service subpages, property pages, and
            custom landing pages.
          </p>
        </div>
        {canWriteContent && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-md"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>New Page / Subpage</span>
          </button>
        )}
      </div>

      {toast && (
        <div
          className={`px-4 py-2.5 rounded-md font-body text-body-sm ${
            toast.type === "success"
              ? "bg-light-primary-container text-light-on-primary-container"
              : "bg-light-error-container text-light-on-error-container"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search pages by title or URL..."
          className="flex-1 min-w-[220px] px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="unpublished">Unpublished</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm"
        >
          <option value="all">All Types</option>
          <option value="system">System</option>
          <option value="service">Service</option>
          <option value="property">Property</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      {loading ? (
        <p className="text-body-sm text-light-on-surface-variant">
          Loading pages...
        </p>
      ) : (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                <th className="py-3 px-4">Page &amp; URL</th>
                <th className="py-3 px-4">Parent / Type</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">SEO &amp; Schema</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const parent = p.parentId ? pageMap.get(p.parentId) : null;
                const seoGood = Boolean(
                  p.seo?.metaTitle?.trim() && p.seo?.metaDescription?.trim()
                );
                return (
                  <tr
                    key={p.id}
                    className="border-b last:border-b-0 border-light-outline-variant hover:bg-light-surface-container-low/50"
                  >
                    <td className="py-3 px-4">
                      <div className="flex flex-col">
                        <span className="font-title text-body-sm text-light-on-surface">
                          {p.title}
                        </span>
                        <span className="font-mono text-[12px] text-light-primary">
                          {p.slug}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-body-sm text-light-on-surface-variant">
                      <span className="capitalize">{p.pageType}</span>
                      {parent && (
                        <div className="text-[11px]">↳ under {parent.title}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm capitalize ${
                          p.status === "published"
                            ? "bg-light-primary-container text-light-on-primary-container"
                            : "bg-light-surface-container text-light-on-surface-variant"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-label">
                        <span
                          className={`px-2 py-0.5 rounded-full ${
                            seoGood
                              ? "bg-light-primary-container text-light-on-primary-container"
                              : "bg-light-error-container text-light-on-error-container"
                          }`}
                        >
                          {seoGood ? "SEO OK" : "Missing Meta"}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant">
                          {p.schemas.length} schema
                        </span>
                        {p.seo?.robotsIndex === "noindex" && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                            noindex
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(p);
                            setOriginalPage(p);
                            setEditorTab("content");
                          }}
                          className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(p);
                            setOriginalPage(p);
                            setEditorTab("seo");
                          }}
                          className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary font-label text-label-sm"
                        >
                          SEO
                        </button>
                        {canWriteContent && (
                          <button
                            type="button"
                            onClick={() => void handleDuplicate(p)}
                            className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary font-label text-label-sm"
                          >
                            Duplicate
                          </button>
                        )}
                        {canDelete && p.isDeletable && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            className="px-2.5 py-1 rounded border border-light-error/30 text-light-error hover:bg-light-error-container font-label text-label-sm"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Page Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-lg w-full p-6 flex flex-col gap-4 shadow-ambient">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              Create New Page / Subpage
            </h3>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Page Title *</span>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                  if (!newSlug) setNewSlug(slugify(e.target.value));
                }}
                placeholder="e.g. Managed Offices in Cyber City"
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">
                Parent Page (optional for subpage)
              </span>
              <select
                value={newParentId}
                onChange={(e) => setNewParentId(e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              >
                <option value="">Top-Level Page (/slug)</option>
                {pages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.slug})
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">URL Slug *</span>
              <input
                type="text"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="managed-offices-cyber-city"
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Initial Status</span>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as PageStatus)}
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving || !newTitle.trim()}
                onClick={() => void handleCreatePage()}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm disabled:opacity-50"
              >
                {saving ? "Creating..." : "Create & Open Builder"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Safeguard Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-lg w-full p-6 flex flex-col gap-4 shadow-ambient">
            <h3 className="font-headline text-title-lg text-light-error">
              Delete Page &ldquo;{deleteTarget.title}&rdquo;?
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Type{" "}
              <code className="font-semibold text-light-on-surface">
                {deleteTarget.slug}
              </code>{" "}
              below to confirm deletion. Optionally set a 301 redirect target to
              prevent 404 traffic loss.
            </p>
            <input
              type="text"
              value={deleteConfirmSlug}
              onChange={(e) => setDeleteConfirmSlug(e.target.value)}
              placeholder={deleteTarget.slug}
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
            />
            <input
              type="text"
              value={deleteRedirectTo}
              onChange={(e) => setDeleteRedirectTo(e.target.value)}
              placeholder="Optional 301 redirect target (e.g. /services)"
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteConfirmSlug("");
                }}
                className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteConfirm()}
                className="px-4 py-2 rounded bg-light-error text-light-on-error font-label text-label-sm"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
