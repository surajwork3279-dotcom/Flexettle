"use client";

import { useState } from "react";
import type {
  MediaAsset,
  OgType,
  RobotsFollow,
  RobotsIndex,
  SeoConfig,
  TwitterCardType,
} from "@/lib/cmsTypes";
import { validateCustomHtmlSnippet } from "@/lib/seo/html-validator";
import { MediaPickerModal } from "./MediaPickerModal";

export interface PageImageAuditRow {
  key: string;
  label: string;
  src: string;
  alt: string;
  onChangeAlt: (newAlt: string) => void;
}

interface OnPageSeoPanelProps {
  seo: SeoConfig;
  onChange: (next: SeoConfig) => void;
  slugPath: string;
  siteUrl?: string;
  canEditAdvanced: boolean;
  canEditCustomCode: boolean;
  customHead?: string;
  customFooter?: string;
  onChangeCustomHead?: (val: string) => void;
  onChangeCustomFooter?: (val: string) => void;
  imageAuditRows?: PageImageAuditRow[];
}

export function OnPageSeoPanel({
  seo,
  onChange,
  slugPath,
  siteUrl = "https://flexettle.com",
  canEditAdvanced,
  canEditCustomCode,
  customHead = "",
  customFooter = "",
  onChangeCustomHead,
  onChangeCustomFooter,
  imageAuditRows = [],
}: OnPageSeoPanelProps) {
  const [serpMode, setSerpMode] = useState<"desktop" | "mobile">("desktop");
  const [pickerTarget, setPickerTarget] = useState<"og" | "twitter" | null>(
    null
  );
  const [showCodePreview, setShowCodePreview] = useState(false);

  const patch = (p: Partial<SeoConfig>) => onChange({ ...seo, ...p });

  const cleanBase = siteUrl.replace(/\/+$/, "");
  const selfCanonical = `${cleanBase}${slugPath === "/" ? "" : slugPath}`;
  const effectiveCanonical =
    seo.autoCanonical || !seo.canonicalUrl.trim()
      ? selfCanonical
      : seo.canonicalUrl.trim();

  const titleLen = (seo.metaTitle || "").length;
  const descLen = (seo.metaDescription || "").length;
  const headCheck = validateCustomHtmlSnippet(customHead, "head");
  const footerCheck = validateCustomHtmlSnippet(customFooter, "footer");
  const missingAltCount = imageAuditRows.filter((r) => !r.alt.trim()).length;

  const handleMediaPick = (asset: MediaAsset) => {
    if (pickerTarget === "og") {
      patch({ ogImage: asset.url, ogImageAlt: asset.altText || seo.ogImageAlt });
    } else if (pickerTarget === "twitter") {
      patch({ twitterImage: asset.url });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Google SERP Live Preview */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-label text-label-md uppercase tracking-wider text-light-primary">
            Google SERP Live Preview
          </span>
          <div className="inline-flex rounded border border-light-outline-variant overflow-hidden">
            <button
              type="button"
              onClick={() => setSerpMode("desktop")}
              className={`px-3 py-1 font-label text-label-sm ${
                serpMode === "desktop"
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface text-light-on-surface-variant"
              }`}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setSerpMode("mobile")}
              className={`px-3 py-1 font-label text-label-sm ${
                serpMode === "mobile"
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface text-light-on-surface-variant"
              }`}
            >
              Mobile
            </button>
          </div>
        </div>

        <div
          className={`p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant ${
            serpMode === "mobile" ? "max-w-[360px]" : "max-w-2xl"
          }`}
        >
          <div className="font-mono text-[12px] text-light-on-surface-variant truncate">
            {effectiveCanonical}
          </div>
          <div className="font-headline text-[18px] leading-snug text-[#1a0dab] mt-0.5 line-clamp-2">
            {seo.metaTitle || "Untitled Page | Flexettle"}
          </div>
          <p className="font-body text-[13px] leading-relaxed text-[#4d5156] mt-1 line-clamp-3">
            {seo.metaDescription ||
              "Add a concise 120–160 character meta description to improve organic click-through rates."}
          </p>
        </div>
      </div>

      {/* Core Meta Title & Description */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
        <h3 className="font-headline text-title-md text-light-on-surface">
          Core Meta Tags
        </h3>

        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface">
              Meta Title
            </span>
            <span
              className={`font-mono text-label-sm tabular-nums ${
                titleLen > 65 || (titleLen > 0 && titleLen < 35)
                  ? "text-light-error"
                  : "text-light-on-surface-variant"
              }`}
            >
              {titleLen} / 60 chars (recommended 50–60)
            </span>
          </div>
          <input
            type="text"
            value={seo.metaTitle}
            onChange={(e) => patch({ metaTitle: e.target.value })}
            placeholder="Page Meta Title | Flexettle"
            className="w-full px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface outline-none focus:border-light-primary"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface">
              Meta Description
            </span>
            <span
              className={`font-mono text-label-sm tabular-nums ${
                descLen > 165 || (descLen > 0 && descLen < 90)
                  ? "text-light-error"
                  : "text-light-on-surface-variant"
              }`}
            >
              {descLen} / 160 chars (recommended 120–160)
            </span>
          </div>
          <textarea
            rows={3}
            value={seo.metaDescription}
            onChange={(e) => patch({ metaDescription: e.target.value })}
            placeholder="Concise summary for Google search snippets..."
            className="w-full px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface outline-none focus:border-light-primary"
          />
        </label>
      </div>

      {/* Canonical & Robots Directives */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="font-headline text-title-md text-light-on-surface">
            Canonical URL &amp; Robots Meta Directives
          </h3>
          {!canEditAdvanced && (
            <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
              Read-only for Editor
            </span>
          )}
        </div>

        <label className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface">
          <input
            type="checkbox"
            disabled={!canEditAdvanced}
            checked={seo.autoCanonical !== false}
            onChange={(e) => patch({ autoCanonical: e.target.checked })}
            className="rounded border-light-outline-variant text-light-primary"
          />
          <span>
            Auto self-referencing canonical (<code>{selfCanonical}</code>)
          </span>
        </label>

        {seo.autoCanonical === false && (
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Custom Canonical URL (must start with https://)
            </span>
            <input
              type="url"
              disabled={!canEditAdvanced}
              value={seo.canonicalUrl}
              onChange={(e) => patch({ canonicalUrl: e.target.value })}
              placeholder={selfCanonical}
              className="w-full px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-body-sm font-mono text-light-on-surface outline-none focus:border-light-primary disabled:opacity-60"
            />
          </label>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Indexing Directive
            </span>
            <select
              disabled={!canEditAdvanced}
              value={seo.robotsIndex || "index"}
              onChange={(e) =>
                patch({ robotsIndex: e.target.value as RobotsIndex })
              }
              className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface disabled:opacity-60"
            >
              <option value="index">index (Allow Search Engines)</option>
              <option value="noindex">noindex (Hide &amp; Exclude from Sitemap)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Link Following
            </span>
            <select
              disabled={!canEditAdvanced}
              value={seo.robotsFollow || "follow"}
              onChange={(e) =>
                patch({ robotsFollow: e.target.value as RobotsFollow })
              }
              className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface disabled:opacity-60"
            >
              <option value="follow">follow</option>
              <option value="nofollow">nofollow</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Max Image Preview
            </span>
            <select
              disabled={!canEditAdvanced}
              value={seo.robotsMaxImagePreview || "large"}
              onChange={(e) =>
                patch({
                  robotsMaxImagePreview: e.target.value as
                    | "large"
                    | "standard"
                    | "none",
                })
              }
              className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface disabled:opacity-60"
            >
              <option value="large">large (Recommended)</option>
              <option value="standard">standard</option>
              <option value="none">none</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-5 pt-1">
          <label className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface">
            <input
              type="checkbox"
              disabled={!canEditAdvanced}
              checked={Boolean(seo.robotsNoArchive)}
              onChange={(e) => patch({ robotsNoArchive: e.target.checked })}
            />
            <span>noarchive</span>
          </label>
          <label className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface">
            <input
              type="checkbox"
              disabled={!canEditAdvanced}
              checked={Boolean(seo.robotsNoSnippet)}
              onChange={(e) => patch({ robotsNoSnippet: e.target.checked })}
            />
            <span>nosnippet</span>
          </label>
        </div>
      </div>

      {/* Open Graph & Twitter/X Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3.5">
          <h3 className="font-headline text-title-md text-light-on-surface">
            Open Graph (Facebook / LinkedIn)
          </h3>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              og:title
            </span>
            <input
              type="text"
              value={seo.ogTitle}
              onChange={(e) => patch({ ogTitle: e.target.value })}
              placeholder="Defaults to Meta Title"
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              og:description
            </span>
            <textarea
              rows={2}
              value={seo.ogDescription}
              onChange={(e) => patch({ ogDescription: e.target.value })}
              placeholder="Defaults to Meta Description"
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                og:type
              </span>
              <select
                value={seo.ogType || "website"}
                onChange={(e) => patch({ ogType: e.target.value as OgType })}
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              >
                <option value="website">website</option>
                <option value="article">article</option>
                <option value="profile">profile</option>
                <option value="product">product</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                og:url
              </span>
              <input
                type="text"
                value={seo.ogUrl}
                onChange={(e) => patch({ ogUrl: e.target.value })}
                placeholder="Defaults to Canonical"
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
              />
            </label>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">
              og:image
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={seo.ogImage}
                onChange={(e) => patch({ ogImage: e.target.value })}
                placeholder="/images/hero-cyber-city.webp"
                className="flex-1 px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
              />
              <button
                type="button"
                onClick={() => setPickerTarget("og")}
                className="px-3 py-2 rounded border border-light-primary text-light-primary hover:bg-light-primary-container font-label text-label-sm shrink-0"
              >
                Pick Image
              </button>
            </div>
            {seo.ogImage && (
              <img
                src={seo.ogImage}
                alt={seo.ogImageAlt || seo.ogTitle || "OG preview"}
                className="w-full h-32 object-cover rounded-md border border-light-outline-variant mt-1"
              />
            )}
          </div>
        </div>

        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3.5">
          <h3 className="font-headline text-title-md text-light-on-surface">
            Twitter / X Card
          </h3>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              twitter:card
            </span>
            <select
              value={seo.twitterCard || "summary_large_image"}
              onChange={(e) =>
                patch({ twitterCard: e.target.value as TwitterCardType })
              }
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            >
              <option value="summary_large_image">summary_large_image</option>
              <option value="summary">summary</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              twitter:title
            </span>
            <input
              type="text"
              value={seo.twitterTitle}
              onChange={(e) => patch({ twitterTitle: e.target.value })}
              placeholder="Defaults to OG / Meta Title"
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              twitter:description
            </span>
            <textarea
              rows={2}
              value={seo.twitterDescription}
              onChange={(e) => patch({ twitterDescription: e.target.value })}
              placeholder="Defaults to OG / Meta Description"
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
          </label>
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">
              twitter:image
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={seo.twitterImage}
                onChange={(e) => patch({ twitterImage: e.target.value })}
                placeholder="Defaults to OG Image"
                className="flex-1 px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
              />
              <button
                type="button"
                onClick={() => setPickerTarget("twitter")}
                className="px-3 py-2 rounded border border-light-primary text-light-primary hover:bg-light-primary-container font-label text-label-sm shrink-0"
              >
                Pick Image
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Page Image ALT Text Inspector */}
      {imageAuditRows.length > 0 && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-headline text-title-md text-light-on-surface">
              Page Image ALT Text Inspector ({imageAuditRows.length})
            </h3>
            {missingAltCount > 0 ? (
              <span className="px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm">
                {missingAltCount} missing ALT
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                All ALT texts populated
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2.5">
            {imageAuditRows.map((row) => (
              <div
                key={row.key}
                className="p-3 rounded-md border border-light-outline-variant bg-light-surface-container-low flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <img
                  src={row.src}
                  alt={row.alt || row.label}
                  className="w-16 h-12 object-cover rounded border border-light-outline-variant shrink-0"
                />
                <div className="flex-1 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface">
                    {row.label}
                  </span>
                  <input
                    type="text"
                    value={row.alt}
                    onChange={(e) => row.onChangeAlt(e.target.value)}
                    placeholder="Enter descriptive ALT text for SEO & accessibility..."
                    className="w-full px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Controlled Custom Head / Footer Snippets */}
      {onChangeCustomHead && onChangeCustomFooter && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface">
                Custom Head &amp; Footer Code (Controlled &amp; Validated)
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Injected server-side inside <code>&lt;head&gt;</code> or before{" "}
                <code>&lt;/body&gt;</code> on this page only.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!canEditCustomCode && (
                <span className="px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                  Admin-Gated
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowCodePreview((p) => !p)}
                className="px-3 py-1.5 rounded border border-light-outline-variant hover:border-light-primary font-label text-label-sm"
              >
                {showCodePreview ? "Hide Preview" : "Preview Output"}
              </button>
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">
              Custom &lt;head&gt; Snippet (&lt;meta&gt;, &lt;link&gt;, &lt;script&gt;)
            </span>
            <textarea
              rows={3}
              disabled={!canEditCustomCode}
              value={customHead}
              onChange={(e) => onChangeCustomHead(e.target.value)}
              placeholder='<meta name="custom-tag" content="value" />'
              className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[12px] disabled:opacity-60"
            />
            {!headCheck.valid && (
              <p className="text-body-sm text-light-error">
                {headCheck.errors.join(" ")}
              </p>
            )}
            {headCheck.warnings.length > 0 && (
              <p className="text-body-sm text-amber-700">
                {headCheck.warnings.join(" ")}
              </p>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface">
              Custom Footer Snippet (before &lt;/body&gt;)
            </span>
            <textarea
              rows={3}
              disabled={!canEditCustomCode}
              value={customFooter}
              onChange={(e) => onChangeCustomFooter(e.target.value)}
              placeholder="<script>/* approved snippet */</script>"
              className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[12px] disabled:opacity-60"
            />
            {!footerCheck.valid && (
              <p className="text-body-sm text-light-error">
                {footerCheck.errors.join(" ")}
              </p>
            )}
          </label>

          {showCodePreview && (
            <div className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-[12px] text-light-on-surface whitespace-pre-wrap">
              {`<!-- HEAD -->\n${customHead || "(empty)"}\n\n<!-- FOOTER -->\n${customFooter || "(empty)"}`}
            </div>
          )}
        </div>
      )}

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={handleMediaPick}
        title={
          pickerTarget === "twitter"
            ? "Select Twitter / X Card Image"
            : "Select Open Graph Image"
        }
      />
    </div>
  );
}
