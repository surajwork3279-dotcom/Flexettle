"use client";

import { useEffect, useState } from "react";
import type {
  BlogPost,
  PageRecord,
  PermissionCapability,
} from "@/lib/cmsTypes";
import { OnPageSeoPanel } from "./OnPageSeoPanel";

export function AdminSeoManager({
  capabilities,
  siteUrl,
}: {
  capabilities: Set<PermissionCapability>;
  siteUrl: string;
}) {
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [selectedPage, setSelectedPage] = useState<PageRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const [pRes, bRes] = await Promise.all([
      fetch("/api/admin/pages", { cache: "no-store" }),
      fetch("/api/admin/blogs", { cache: "no-store" }),
    ]);
    const pJson = (await pRes.json()) as { pages?: PageRecord[] };
    const bJson = (await bRes.json()) as { blogs?: BlogPost[] };
    setPages(pJson.pages || []);
    setBlogs(bJson.blogs || []);
    if (!selectedPage && pJson.pages?.[0]) {
      setSelectedPage(pJson.pages[0]);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveSelectedPage = async () => {
    if (!selectedPage) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/pages/${selectedPage.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seo: selectedPage.seo,
          customHead: selectedPage.customHead,
          customFooter: selectedPage.customFooter,
          changeSummary: `Updated On-Page SEO for ${selectedPage.slug}`,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        page?: PageRecord;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.page) {
        throw new Error(json.error || "Failed to save SEO settings.");
      }
      setSelectedPage(json.page);
      setPages((prev) =>
        prev.map((p) => (p.id === json.page!.id ? json.page! : p))
      );
      setMsg(`Saved SSR On-Page SEO for ${json.page.slug}.`);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed to save SEO.");
    } finally {
      setSaving(false);
    }
  };

  const missingMetaCount = pages.filter(
    (p) => !p.seo?.metaTitle?.trim() || !p.seo?.metaDescription?.trim()
  ).length;
  const noindexCount = pages.filter(
    (p) => p.seo?.robotsIndex === "noindex"
  ).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Central On-Page SEO Management
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Audit and edit server-rendered Meta Title, Description, Canonical,
            Robots, Open Graph, Twitter/X Cards, and Custom Code per page.
          </p>
        </div>
        <div className="flex gap-2 font-label text-label-sm">
          <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container">
            {pages.length} Pages · {blogs.length} Blogs
          </span>
          <span className="px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant">
            {missingMetaCount} missing meta · {noindexCount} noindex
          </span>
        </div>
      </div>

      {msg && (
        <div className="px-4 py-2.5 rounded-md bg-light-primary-container text-light-on-primary-container font-body text-body-sm">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden max-h-[75vh] overflow-y-auto">
          <div className="px-4 py-3 bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
            Select Page to Optimize
          </div>
          {pages.map((p) => {
            const active = selectedPage?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedPage(p);
                  setMsg(null);
                }}
                className={`w-full text-left px-4 py-3 border-b last:border-b-0 border-light-outline-variant flex flex-col gap-0.5 transition-colors ${
                  active
                    ? "bg-light-primary-container/60"
                    : "hover:bg-light-surface-container-low"
                }`}
              >
                <span className="font-title text-body-sm text-light-on-surface">
                  {p.title}
                </span>
                <span className="font-mono text-[11px] text-light-primary">
                  {p.slug}
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 flex flex-col gap-4">
          {selectedPage ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    {selectedPage.title}
                  </h3>
                  <span className="font-mono text-label-sm text-light-primary">
                    {selectedPage.slug}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveSelectedPage()}
                  className="px-5 py-2.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-md disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save On-Page SEO"}
                </button>
              </div>
              <OnPageSeoPanel
                seo={selectedPage.seo}
                onChange={(seo) => setSelectedPage({ ...selectedPage, seo })}
                slugPath={selectedPage.slug}
                siteUrl={siteUrl}
                canEditAdvanced={capabilities.has("seo.write_advanced")}
                canEditCustomCode={capabilities.has("seo.custom_code")}
                customHead={selectedPage.customHead}
                customFooter={selectedPage.customFooter}
                onChangeCustomHead={(customHead) =>
                  setSelectedPage({ ...selectedPage, customHead })
                }
                onChangeCustomFooter={(customFooter) =>
                  setSelectedPage({ ...selectedPage, customFooter })
                }
              />
            </>
          ) : (
            <p className="text-body-sm text-light-on-surface-variant">
              Select a page on the left to edit its SEO settings.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
