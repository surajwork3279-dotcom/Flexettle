"use client";

import { useEffect, useState } from "react";
import type { PageRecord, PermissionCapability } from "@/lib/cmsTypes";
import { SchemaEntityEditor } from "./SchemaEntityEditor";

export function AdminSchemaManager({
  capabilities,
  siteUrl,
}: {
  capabilities: Set<PermissionCapability>;
  siteUrl: string;
}) {
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [selected, setSelected] = useState<PageRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  useEffect(() => {
    fetch("/api/admin/pages", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { pages?: PageRecord[] }) => {
        const list = j.pages || [];
        setPages(list);
        if (list[0]) setSelected(list[0]);
      });
  }, []);

  const canEdit = capabilities.has("schema.write");

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/pages/${selected.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schemas: selected.schemas,
          changeSummary: `Updated JSON-LD schemas for ${selected.slug}`,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        page?: PageRecord;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.page) {
        throw new Error(json.error || "Schema validation failed.");
      }
      setSelected(json.page);
      setPages((prev) =>
        prev.map((p) => (p.id === json.page!.id ? json.page! : p))
      );
      setMsg({
        type: "ok",
        text: `Saved & validated ${json.page.schemas.length} schema entity(ies) on ${json.page.slug}.`,
      });
    } catch (e) {
      setMsg({
        type: "err",
        text: e instanceof Error ? e.message : "Failed to save schema.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Schema Markup (JSON-LD) Management
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Manage multi-entity structured data per page with live JSON syntax
          checks, duplicate detection, and Google Rich Results linting.
        </p>
      </div>

      {msg && (
        <div
          className={`px-4 py-2.5 rounded-md text-body-sm ${
            msg.type === "ok"
              ? "bg-light-primary-container text-light-on-primary-container"
              : "bg-light-error-container text-light-on-error-container"
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden max-h-[75vh] overflow-y-auto">
          <div className="px-4 py-3 bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
            Pages ({pages.length})
          </div>
          {pages.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelected(p);
                setMsg(null);
              }}
              className={`w-full text-left px-4 py-3 border-b last:border-b-0 border-light-outline-variant flex items-center justify-between gap-2 ${
                selected?.id === p.id
                  ? "bg-light-primary-container/60"
                  : "hover:bg-light-surface-container-low"
              }`}
            >
              <div className="flex flex-col min-w-0">
                <span className="font-title text-body-sm text-light-on-surface truncate">
                  {p.title}
                </span>
                <span className="font-mono text-[11px] text-light-primary truncate">
                  {p.slug}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-[11px] shrink-0">
                {p.schemas.length}
              </span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 flex flex-col gap-4">
          {selected && (
            <>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    {selected.title}
                  </h3>
                  <span className="font-mono text-label-sm text-light-primary">
                    {selected.slug}
                  </span>
                </div>
                {canEdit && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSave()}
                    className="px-5 py-2.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-md disabled:opacity-60"
                  >
                    {saving ? "Validating & Saving..." : "Save Schema Entities"}
                  </button>
                )}
              </div>
              <SchemaEntityEditor
                schemas={selected.schemas}
                onChange={(schemas) => setSelected({ ...selected, schemas })}
                canEdit={canEdit}
                pageContext={{
                  siteUrl,
                  pageTitle: selected.seo.metaTitle || selected.title,
                  pageDescription:
                    selected.seo.metaDescription || selected.content.intro || "",
                  pagePath: selected.slug,
                  imageUrl: selected.seo.ogImage,
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
