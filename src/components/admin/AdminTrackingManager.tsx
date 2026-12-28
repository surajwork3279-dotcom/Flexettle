"use client";

import { useEffect, useState } from "react";
import type {
  ApprovedCustomTag,
  PermissionCapability,
  TrackingSettings,
} from "@/lib/cmsTypes";
import { validateTrackingConfig } from "@/lib/seo/html-validator";

export function AdminTrackingManager({
  capabilities,
  username,
}: {
  capabilities: Set<PermissionCapability>;
  username: string;
}) {
  const [tracking, setTracking] = useState<TrackingSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const canWriteIds = capabilities.has("tracking.write_ids");
  const canWriteCustom = capabilities.has("tracking.write_custom");

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { settings?: { tracking: TrackingSettings } }) => {
        if (j.settings?.tracking) setTracking(j.settings.tracking);
      });
  }, []);

  if (!tracking) {
    return (
      <p className="text-body-sm text-light-on-surface-variant">
        Loading tracking configuration...
      </p>
    );
  }

  const check = validateTrackingConfig(tracking);

  const save = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "tracking", value: tracking }),
      });
      const j = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !j.ok) throw new Error(j.error || "Save failed");
      setMsg({
        type: "ok",
        text: "Tracking & Integrations saved — injected SSR on public routes only (isolated from /admin).",
      });
    } catch (e) {
      setMsg({
        type: "err",
        text: e instanceof Error ? e.message : "Failed to save tracking.",
      });
    } finally {
      setSaving(false);
    }
  };

  const addCustomTag = () => {
    const next: ApprovedCustomTag = {
      id: `tag_${Date.now().toString(36)}`,
      name: "Microsoft Clarity",
      placement: "head",
      code: "",
      enabled: false,
      approvedBy: username,
      updatedAt: new Date().toISOString(),
    };
    setTracking({
      ...tracking,
      customTags: [...(tracking.customTags || []), next],
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Tracking &amp; Integrations
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Configure GTM, GA4, Google Ads, Meta Pixel, Search Console
            verification, and approved third-party tags. Strictly excluded from{" "}
            <code>/admin</code>.
          </p>
        </div>
        {canWriteIds && (
          <button
            type="button"
            disabled={saving || !check.valid}
            onClick={() => void save()}
            className="px-5 py-2.5 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-md disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Tracking Settings"}
          </button>
        )}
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

      {check.errors.length > 0 && (
        <div className="p-3.5 rounded-md bg-light-error-container text-light-on-error-container text-body-sm">
          {check.errors.join(" ")}
        </div>
      )}
      {check.warnings.length > 0 && (
        <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-body-sm">
          {check.warnings.join(" ")}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* GTM */}
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-title-md">Google Tag Manager</h3>
            <input
              type="checkbox"
              disabled={!canWriteIds}
              checked={tracking.gtm.enabled}
              onChange={(e) =>
                setTracking({
                  ...tracking,
                  gtm: { ...tracking.gtm, enabled: e.target.checked },
                })
              }
            />
          </div>
          <input
            type="text"
            disabled={!canWriteIds}
            value={tracking.gtm.containerId}
            onChange={(e) =>
              setTracking({
                ...tracking,
                gtm: { ...tracking.gtm, containerId: e.target.value },
              })
            }
            placeholder="GTM-XXXXXXX"
            className="px-3 py-2 rounded border border-light-outline-variant font-mono text-body-sm"
          />
        </div>

        {/* GA4 */}
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-title-md">Google Analytics 4</h3>
            <input
              type="checkbox"
              disabled={!canWriteIds}
              checked={tracking.ga4.enabled}
              onChange={(e) =>
                setTracking({
                  ...tracking,
                  ga4: { ...tracking.ga4, enabled: e.target.checked },
                })
              }
            />
          </div>
          <input
            type="text"
            disabled={!canWriteIds}
            value={tracking.ga4.measurementId}
            onChange={(e) =>
              setTracking({
                ...tracking,
                ga4: { ...tracking.ga4, measurementId: e.target.value },
              })
            }
            placeholder="G-XXXXXXXXXX"
            className="px-3 py-2 rounded border border-light-outline-variant font-mono text-body-sm"
          />
        </div>

        {/* Google Ads */}
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-title-md">Google Ads</h3>
            <input
              type="checkbox"
              disabled={!canWriteIds}
              checked={tracking.googleAds.enabled}
              onChange={(e) =>
                setTracking({
                  ...tracking,
                  googleAds: { ...tracking.googleAds, enabled: e.target.checked },
                })
              }
            />
          </div>
          <input
            type="text"
            disabled={!canWriteIds}
            value={tracking.googleAds.conversionId}
            onChange={(e) =>
              setTracking({
                ...tracking,
                googleAds: {
                  ...tracking.googleAds,
                  conversionId: e.target.value,
                },
              })
            }
            placeholder="AW-123456789"
            className="px-3 py-2 rounded border border-light-outline-variant font-mono text-body-sm"
          />
          <input
            type="text"
            disabled={!canWriteIds}
            value={tracking.googleAds.conversionLabel}
            onChange={(e) =>
              setTracking({
                ...tracking,
                googleAds: {
                  ...tracking.googleAds,
                  conversionLabel: e.target.value,
                },
              })
            }
            placeholder="Optional default conversion label"
            className="px-3 py-2 rounded border border-light-outline-variant font-mono text-body-sm"
          />
        </div>

        {/* Meta Pixel */}
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-title-md">Meta Pixel</h3>
            <input
              type="checkbox"
              disabled={!canWriteIds}
              checked={tracking.metaPixel.enabled}
              onChange={(e) =>
                setTracking({
                  ...tracking,
                  metaPixel: { ...tracking.metaPixel, enabled: e.target.checked },
                })
              }
            />
          </div>
          <input
            type="text"
            disabled={!canWriteIds}
            value={tracking.metaPixel.pixelId}
            onChange={(e) =>
              setTracking({
                ...tracking,
                metaPixel: { ...tracking.metaPixel, pixelId: e.target.value },
              })
            }
            placeholder="15-digit Meta Pixel ID"
            className="px-3 py-2 rounded border border-light-outline-variant font-mono text-body-sm"
          />
        </div>
      </div>

      {/* Verification Meta Tags */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm">
            Google Search Console Verification Code
          </span>
          <input
            type="text"
            disabled={!canWriteIds}
            value={tracking.verification.googleSiteVerification}
            onChange={(e) =>
              setTracking({
                ...tracking,
                verification: {
                  ...tracking.verification,
                  googleSiteVerification: e.target.value,
                },
              })
            }
            placeholder="google-site-verification content value"
            className="px-3 py-2 rounded border border-light-outline-variant font-mono text-body-sm"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm">
            Bing Webmaster Verification Code (msvalidate.01)
          </span>
          <input
            type="text"
            disabled={!canWriteIds}
            value={tracking.verification.bingSiteVerification}
            onChange={(e) =>
              setTracking({
                ...tracking,
                verification: {
                  ...tracking.verification,
                  bingSiteVerification: e.target.value,
                },
              })
            }
            placeholder="Bing verification token"
            className="px-3 py-2 rounded border border-light-outline-variant font-mono text-body-sm"
          />
        </label>
      </div>

      {/* Approved Custom Tracking Tags (Admin Only) */}
      <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-headline text-title-md">
              Approved Custom Tracking Tags (Admin-Only)
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Add Microsoft Clarity, LinkedIn Insight, or HubSpot snippets with
              placement control.
            </p>
          </div>
          {canWriteCustom && (
            <button
              type="button"
              onClick={addCustomTag}
              className="px-3.5 py-1.5 rounded border border-light-primary text-light-primary font-label text-label-sm"
            >
              + Add Custom Tag
            </button>
          )}
        </div>

        {(tracking.customTags || []).map((tag, idx) => (
          <div
            key={tag.id}
            className="p-4 rounded-md border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="checkbox"
                disabled={!canWriteCustom}
                checked={tag.enabled}
                onChange={(e) => {
                  const next = [...tracking.customTags];
                  next[idx] = { ...tag, enabled: e.target.checked };
                  setTracking({ ...tracking, customTags: next });
                }}
              />
              <input
                type="text"
                disabled={!canWriteCustom}
                value={tag.name}
                onChange={(e) => {
                  const next = [...tracking.customTags];
                  next[idx] = { ...tag, name: e.target.value };
                  setTracking({ ...tracking, customTags: next });
                }}
                className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
              />
              <select
                disabled={!canWriteCustom}
                value={tag.placement}
                onChange={(e) => {
                  const next = [...tracking.customTags];
                  next[idx] = {
                    ...tag,
                    placement: e.target.value as ApprovedCustomTag["placement"],
                  };
                  setTracking({ ...tracking, customTags: next });
                }}
                className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
              >
                <option value="head">&lt;head&gt;</option>
                <option value="body_start">Top of &lt;body&gt;</option>
                <option value="body_end">Before &lt;/body&gt;</option>
              </select>
              {canWriteCustom && (
                <button
                  type="button"
                  onClick={() =>
                    setTracking({
                      ...tracking,
                      customTags: tracking.customTags.filter(
                        (x) => x.id !== tag.id
                      ),
                    })
                  }
                  className="ml-auto px-2.5 py-1 rounded text-light-error text-label-sm"
                >
                  Remove
                </button>
              )}
            </div>
            <textarea
              rows={3}
              disabled={!canWriteCustom}
              value={tag.code}
              onChange={(e) => {
                const next = [...tracking.customTags];
                next[idx] = { ...tag, code: e.target.value };
                setTracking({ ...tracking, customTags: next });
              }}
              placeholder="<script>...</script>"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface font-mono text-[12px]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
