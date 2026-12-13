"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CORRIDORS,
  SITE_INFO,
  type AvailabilityMode,
  type PropertyCategory,
  type PropertyItem,
} from "@/data/flexettle";
import { PropertyPrice } from "@/components/CurrencyContext";
import {
  AMENITY_ICON_OPTIONS,
  UNIT_ICON_OPTIONS,
  slugify,
} from "@/lib/cmsTypes";
import {
  AdminImageDropzone,
  type UploadedImageResult,
} from "./AdminImageDropzone";

interface PropertyWysiwygEditorProps {
  initialProperty: PropertyItem;
  isNew: boolean;
  onBack: () => void;
  onSaved: (saved: PropertyItem, previousSlug?: string) => void;
}

function formatInrDisplay(rent?: number): string {
  if (!rent || rent <= 0) return "Price on Request";
  return `From ₹${rent.toLocaleString("en-IN")} / mo`;
}

export function PropertyWysiwygEditor({
  initialProperty,
  isNew,
  onBack,
  onSaved,
}: PropertyWysiwygEditorProps) {
  const [draft, setDraft] = useState<PropertyItem>(initialProperty);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [pricingPreviewMode, setPricingPreviewMode] =
    useState<AvailabilityMode>(initialProperty.availability[0] ?? "rent");
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [openIconPickerIdx, setOpenIconPickerIdx] = useState<number | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const replaceIdxRef = useRef<number | null>(null);

  const isDirty =
    isNew || JSON.stringify(draft) !== JSON.stringify(initialProperty);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMapModalOpen(false);
        setOpenIconPickerIdx(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updateDraft = (updater: (prev: PropertyItem) => PropertyItem) => {
    setDraft((prev) => {
      const next = updater(prev);
      const syncedHero = next.gallery[0] ?? next.heroImage;
      const availLabel = next.availability
        .map((m) => (m === "rent" ? "Rent" : m === "buy" ? "Buy" : "Managed"))
        .join(" · ");
      return {
        ...next,
        heroImage: syncedHero,
        availabilityLabel: availLabel || "Rent",
      };
    });
  };

  const toggleAvailability = (mode: AvailabilityMode) => {
    updateDraft((prev) => {
      const exists = prev.availability.includes(mode);
      if (exists && prev.availability.length === 1) return prev;
      const nextAvail = exists
        ? prev.availability.filter((m) => m !== mode)
        : [...prev.availability, mode];
      return { ...prev, availability: nextAvail };
    });
  };

  const updateModePrice = (mode: AvailabilityMode, rawValue: string) => {
    const digits = rawValue.replace(/[^0-9]/g, "");
    const amount = digits ? Number(digits) : undefined;
    updateDraft((prev) => {
      const nextPrices = { ...prev.modePrices, [mode]: amount };
      return {
        ...prev,
        modePrices: nextPrices,
        startingPriceInr:
          mode === "rent"
            ? amount
              ? `₹${amount}`
              : "On Request"
            : prev.startingPriceInr,
        priceDisplay:
          mode === "rent"
            ? formatInrDisplay(amount)
            : prev.priceDisplay,
        // Clear static multiCurrency when rent is edited so FX calculates live from modePrices
        multiCurrency: mode === "rent" ? undefined : prev.multiCurrency,
      };
    });
  };

  const handleGalleryUpload = (items: UploadedImageResult[]) => {
    updateDraft((prev) => {
      const additions = items.map((item, i) => ({
        src: item.url,
        alt: `${prev.name || "Property"} — Photo ${prev.gallery.length + i + 1}`,
      }));
      return {
        ...prev,
        gallery: [...prev.gallery, ...additions],
      };
    });
    setToast({
      type: "success",
      text: `Added ${items.length} optimized WebP ${items.length === 1 ? "photo" : "photos"} to gallery.`,
    });
  };

  const moveGalleryPhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.gallery.length) return;
    updateDraft((prev) => {
      const next = [...prev.gallery];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return { ...prev, gallery: next };
    });
    setActiveImageIdx(target);
  };

  const setAsCover = (idx: number) => {
    if (idx === 0) return;
    updateDraft((prev) => {
      const next = [...prev.gallery];
      const [picked] = next.splice(idx, 1);
      next.unshift(picked);
      return { ...prev, gallery: next };
    });
    setActiveImageIdx(0);
  };

  const deleteGalleryPhoto = (idx: number) => {
    updateDraft((prev) => {
      if (prev.gallery.length <= 1) return prev;
      const next = prev.gallery.filter((_, i) => i !== idx);
      return { ...prev, gallery: next };
    });
    setActiveImageIdx((prev) => Math.max(0, Math.min(prev, draft.gallery.length - 2)));
  };

  const triggerReplacePhoto = (idx: number) => {
    replaceIdxRef.current = idx;
    replaceInputRef.current?.click();
  };

  const handleReplaceFile = async (file: File) => {
    const idx = replaceIdxRef.current;
    if (idx === null) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", draft.slug || "properties");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.url) {
        throw new Error(json.error || "Replacement upload failed.");
      }
      updateDraft((prev) => {
        const next = [...prev.gallery];
        next[idx] = { ...next[idx], src: json.url! };
        return { ...prev, gallery: next };
      });
      setToast({ type: "success", text: "Replaced photo with optimized WebP." });
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Photo replace failed.",
      });
    } finally {
      if (replaceInputRef.current) replaceInputRef.current.value = "";
    }
  };

  const handleSave = async () => {
    if (!draft.name.trim()) {
      setToast({ type: "error", text: "Property name cannot be empty." });
      return;
    }
    const cleanSlug = slugify(draft.slug || draft.name);
    if (!cleanSlug) {
      setToast({ type: "error", text: "Please provide a valid URL slug." });
      return;
    }

    setSaving(true);
    setToast(null);
    try {
      const payload: PropertyItem = {
        ...draft,
        name: draft.name.trim(),
        slug: cleanSlug,
      };

      const url = isNew
        ? "/api/admin/properties"
        : `/api/admin/properties/${encodeURIComponent(initialProperty.slug)}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        property?: PropertyItem;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.property) {
        throw new Error(json.error || "Could not save property.");
      }

      setDraft(json.property);
      setToast({
        type: "success",
        text: "Saved & published live! Public pages are updated.",
      });
      onSaved(json.property, isNew ? undefined : initialProperty.slug);
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save property.",
      });
    } finally {
      setSaving(false);
    }
  };

  const gallery = draft.gallery;
  const mainImage = gallery[activeImageIdx] ?? gallery[0];
  const sideIndices = gallery
    .map((_, idx) => idx)
    .filter((idx) => idx !== activeImageIdx)
    .slice(0, 3);

  return (
    <div className="flex flex-col pb-24">
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleReplaceFile(f);
        }}
      />

      {/* Top WYSIWYG Context Strip */}
      <div className="bg-light-primary-container border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-light-on-primary-container">
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              edit_note
            </span>
            <span className="font-label text-label-md">
              WYSIWYG Property Editor · Click any title, spec, price, amenity,
              or photo directly below to edit inline
            </span>
          </div>
          {!isNew && (
            <Link
              href={`/properties/${draft.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
            >
              <span>Open Live Page</span>
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                open_in_new
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* SECTION 1: Property Header & Gallery Showcase (Exact Parity with PropertyDetailView) */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
          {/* Contextual Title Bar */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-2 flex-1 min-w-0">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:text-light-primary-hover w-fit"
              >
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span>Back to All Properties</span>
              </button>

              {/* Inline Editable Property Name */}
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateDraft((prev) => ({
                      ...prev,
                      name: val,
                      slug: slugTouched ? prev.slug : slugify(val),
                    }));
                  }}
                  placeholder="Property Name (e.g. DLF Park Place)"
                  aria-label="Property Name"
                  className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface bg-transparent border border-dashed border-light-outline-variant hover:border-light-primary focus:border-light-primary focus:ring-1 focus:ring-light-primary rounded px-2 py-0.5 min-w-[260px] flex-1 max-w-2xl"
                />

                {/* Clickable Rent / Buy / Managed Toggles */}
                <div
                  role="group"
                  aria-label="Toggle availability modes"
                  className="inline-flex items-center gap-1.5"
                >
                  {(["rent", "buy", "managed"] as const).map((mode) => {
                    const active = draft.availability.includes(mode);
                    const label =
                      mode === "rent"
                        ? "Rent"
                        : mode === "buy"
                          ? "Buy"
                          : "Managed";
                    return (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleAvailability(mode)}
                        className={
                          active
                            ? "px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container border border-light-primary font-label text-label-md transition-colors duration-state-change"
                            : "px-3 py-1 rounded-full bg-light-surface text-light-on-surface-variant border border-light-outline-variant hover:border-light-primary font-label text-label-md transition-colors duration-state-change"
                        }
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inline Editable Address */}
              <div className="flex items-center gap-1.5 text-light-on-surface-variant max-w-2xl">
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary shrink-0"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <input
                  type="text"
                  value={draft.location}
                  onChange={(e) =>
                    updateDraft((prev) => ({ ...prev, location: e.target.value }))
                  }
                  placeholder="Sector 54, Golf Course Road, Gurgaon"
                  aria-label="Property Address"
                  className="font-body text-body-md text-light-on-surface-variant bg-transparent border border-dashed border-light-outline-variant hover:border-light-primary focus:border-light-primary focus:ring-1 focus:ring-light-primary rounded px-2 py-0.5 w-full"
                />
              </div>

              {/* Compact Routing & Classification Strip */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <label className="inline-flex items-center gap-1.5 text-body-sm text-light-on-surface-variant">
                  <span className="font-label text-label-sm uppercase">Slug:</span>
                  <input
                    type="text"
                    value={draft.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      updateDraft((prev) => ({
                        ...prev,
                        slug: slugify(e.target.value),
                      }));
                    }}
                    className="font-mono text-[12px] px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface focus:border-light-primary w-56"
                  />
                </label>

                <label className="inline-flex items-center gap-1.5 text-body-sm text-light-on-surface-variant">
                  <span className="font-label text-label-sm uppercase">Type:</span>
                  <select
                    value={draft.type}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        type: e.target.value as PropertyCategory,
                      }))
                    }
                    className="font-body text-body-sm px-2 py-1 rounded border border-light-outline-variant bg-light-surface text-light-on-surface focus:border-light-primary"
                  >
                    <option value="Residential">Residential</option>
                    <option value="Commercial / Office">
                      Commercial / Office
                    </option>
                  </select>
                </label>

                <label className="inline-flex items-center gap-1.5 text-body-sm text-light-on-surface-variant">
                  <span className="font-label text-label-sm uppercase">
                    Corridor:
                  </span>
                  <select
                    value={draft.corridorSlug}
                    onChange={(e) => {
                      const picked = CORRIDORS.find(
                        (c) => c.slug === e.target.value
                      );
                      if (picked) {
                        updateDraft((prev) => ({
                          ...prev,
                          corridor: picked.name,
                          corridorSlug: picked.slug,
                        }));
                      }
                    }}
                    className="font-body text-body-sm px-2 py-1 rounded border border-light-outline-variant bg-light-surface text-light-on-surface focus:border-light-primary"
                  >
                    {CORRIDORS.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => setMapModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-surface text-light-primary border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  map
                </span>
                <span className="font-label text-label-lg">
                  Edit Map View
                </span>
              </button>
            </div>
          </div>

          {/* Dominant Visual Gallery Grid + Drag & Drop Uploader */}
          <div className="flex flex-col gap-gutter-md">
            {gallery.length > 0 && mainImage && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
                <div className="lg:col-span-7 border border-light-outline-variant rounded-xl overflow-hidden bg-light-surface-container-low relative">
                  <img
                    src={mainImage.src}
                    alt={mainImage.alt}
                    className="w-full h-80 lg:h-[440px] object-cover"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-sm text-light-on-surface">
                    {activeImageIdx === 0
                      ? "Cover Photo (1)"
                      : `Photo ${activeImageIdx + 1} of ${gallery.length}`}
                  </div>
                </div>
                <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-gutter-md">
                  {sideIndices[0] !== undefined ? (
                    <div className="border border-light-outline-variant rounded-xl overflow-hidden bg-light-surface-container-low">
                      <img
                        src={gallery[sideIndices[0]].src}
                        alt={gallery[sideIndices[0]].alt}
                        onClick={() => setActiveImageIdx(sideIndices[0])}
                        className="w-full h-40 lg:h-[212px] object-cover cursor-pointer hover:opacity-95"
                      />
                    </div>
                  ) : (
                    <div className="border border-dashed border-light-outline-variant rounded-xl h-40 lg:h-[212px] flex items-center justify-center text-body-sm text-light-on-surface-variant bg-light-surface-container-low">
                      Upload more photos below
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-gutter-md">
                    {[1, 2].map((offset) => {
                      const imgIdx = sideIndices[offset];
                      return imgIdx !== undefined ? (
                        <div
                          key={gallery[imgIdx].src}
                          className="border border-light-outline-variant rounded-xl overflow-hidden bg-light-surface-container-low"
                        >
                          <img
                            src={gallery[imgIdx].src}
                            alt={gallery[imgIdx].alt}
                            onClick={() => setActiveImageIdx(imgIdx)}
                            className="w-full h-40 lg:h-[212px] object-cover cursor-pointer hover:opacity-95"
                          />
                        </div>
                      ) : (
                        <div
                          key={offset}
                          className="border border-dashed border-light-outline-variant rounded-xl h-40 lg:h-[212px] flex items-center justify-center text-body-sm text-light-on-surface-variant bg-light-surface-container-low"
                        >
                          Slot {offset + 2}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Drag-and-Drop Gallery Upload Zone */}
            <AdminImageDropzone
              folder={draft.slug || "properties"}
              multiple
              label="Drag & drop property photos here, or click to browse"
              onUploaded={handleGalleryUpload}
              onError={(msg) => setToast({ type: "error", text: msg })}
            />

            {/* Manage All Gallery Photos (Reorder / Set Cover / Alt / Replace / Delete) */}
            {gallery.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
                {gallery.map((photo, idx) => (
                  <div
                    key={`${photo.src}-${idx}`}
                    className={`border rounded-lg p-2.5 bg-light-surface flex flex-col gap-2 ${
                      idx === activeImageIdx
                        ? "border-light-primary"
                        : "border-light-outline-variant"
                    }`}
                  >
                    <div className="relative rounded overflow-hidden">
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        onClick={() => setActiveImageIdx(idx)}
                        className="w-full h-28 object-cover cursor-pointer"
                      />
                      {idx === 0 && (
                        <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-light-primary text-light-on-primary font-label text-[10px]">
                          COVER
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={photo.alt}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => {
                          const next = [...prev.gallery];
                          next[idx] = { ...next[idx], alt: val };
                          return { ...prev, gallery: next };
                        });
                      }}
                      placeholder="Photo alt text"
                      aria-label={`Photo ${idx + 1} alt text`}
                      className="w-full px-2 py-1 rounded border border-light-outline-variant text-[12px] text-light-on-surface bg-light-surface-container-low focus:border-light-primary"
                    />
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveGalleryPhoto(idx, -1)}
                          title="Move left"
                          className="w-7 h-7 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface disabled:opacity-30 hover:border-light-primary"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            chevron_left
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={idx === gallery.length - 1}
                          onClick={() => moveGalleryPhoto(idx, 1)}
                          title="Move right"
                          className="w-7 h-7 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface disabled:opacity-30 hover:border-light-primary"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            chevron_right
                          </span>
                        </button>
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={() => setAsCover(idx)}
                            className="px-2 h-7 rounded border border-light-outline-variant font-label text-[11px] text-light-primary hover:border-light-primary"
                          >
                            Cover
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => triggerReplacePhoto(idx)}
                          title="Replace image"
                          className="w-7 h-7 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:border-light-primary hover:text-light-primary"
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            swap_horiz
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={gallery.length <= 1}
                          onClick={() => deleteGalleryPhoto(idx)}
                          title="Delete photo"
                          className="w-7 h-7 rounded border border-light-outline-variant flex items-center justify-center text-light-error disabled:opacity-30 hover:border-light-error"
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Compact Price & Key Specs Bar (Exact Parity + Inline Inputs) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md p-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-xl">
            {/* Live Price Preview + INR Tier Inputs */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="flex items-center gap-1.5">
                {draft.availability.map((m) => {
                  const active = pricingPreviewMode === m;
                  const label =
                    m === "rent" ? "Rent" : m === "buy" ? "Buy" : "Managed";
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPricingPreviewMode(m)}
                      className={
                        active
                          ? "px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-md leading-none"
                          : "px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant font-label text-label-md leading-none"
                      }
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <PropertyPrice
                property={draft}
                mode={pricingPreviewMode}
                priceClassName="font-headline text-headline-sm text-light-on-surface tabular-nums"
              />

              <div className="grid grid-cols-3 gap-2 pt-1 border-t border-light-outline-variant">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] text-light-on-surface-variant uppercase">
                    Rent (₹/mo)
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={draft.modePrices.rent ?? ""}
                    onChange={(e) => updateModePrice("rent", e.target.value)}
                    placeholder="135000"
                    className="px-2 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm tabular-nums focus:border-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] text-light-on-surface-variant uppercase">
                    Buy (₹ total)
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={draft.modePrices.buy ?? ""}
                    onChange={(e) => updateModePrice("buy", e.target.value)}
                    placeholder="57500000"
                    className="px-2 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm tabular-nums focus:border-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] text-light-on-surface-variant uppercase">
                    Managed (₹/mo)
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={draft.modePrices.managed ?? ""}
                    onChange={(e) => updateModePrice("managed", e.target.value)}
                    placeholder="190000"
                    className="px-2 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm tabular-nums focus:border-light-primary"
                  />
                </label>
              </div>
            </div>

            {/* Key Specs Inline Fields */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                  Layouts
                </span>
                <input
                  type="text"
                  value={draft.layouts}
                  onChange={(e) =>
                    updateDraft((prev) => ({ ...prev, layouts: e.target.value }))
                  }
                  className="font-title text-title-md text-light-on-surface bg-light-surface border border-light-outline-variant focus:border-light-primary rounded px-2.5 py-1.5"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                  Area
                </span>
                <input
                  type="text"
                  value={draft.areaRange}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      areaRange: e.target.value,
                    }))
                  }
                  className="font-title text-title-md text-light-on-surface tabular-nums bg-light-surface border border-light-outline-variant focus:border-light-primary rounded px-2.5 py-1.5"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                  Estate
                </span>
                <input
                  type="text"
                  value={draft.estateSummary}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      estateSummary: e.target.value,
                    }))
                  }
                  className="font-title text-title-md text-light-on-surface bg-light-surface border border-light-outline-variant focus:border-light-primary rounded px-2.5 py-1.5"
                />
              </label>

              <label className="sm:col-span-3 flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                  Card Summary &amp; Overview
                </span>
                <textarea
                  rows={2}
                  value={draft.shortDescription}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      shortDescription: e.target.value,
                      specs: prev.specs || prev.layouts,
                    }))
                  }
                  className="font-body text-body-sm text-light-on-surface bg-light-surface border border-light-outline-variant focus:border-light-primary rounded px-2.5 py-1.5"
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Icon-Driven Building Amenities (Full Inline CRUD) */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Building Amenities
              </h2>
              <span className="font-label text-label-md text-light-primary uppercase tabular-nums">
                {draft.amenities.length} Verified Features
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                updateDraft((prev) => ({
                  ...prev,
                  amenities: [
                    ...prev.amenities,
                    { icon: "check_circle", label: "New Amenity" },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-surface text-light-primary border border-light-primary hover:bg-light-primary-container font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Add Amenity</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
            {draft.amenities.map((amenity, idx) => (
              <div
                key={idx}
                className="relative bg-light-surface border border-light-outline-variant rounded-lg p-gutter-md flex flex-col items-center text-center gap-2.5"
              >
                <button
                  type="button"
                  aria-label={`Remove ${amenity.label}`}
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      amenities: prev.amenities.filter((_, i) => i !== idx),
                    }))
                  }
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded flex items-center justify-center text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container"
                >
                  <span className="material-symbols-outlined text-[15px]">
                    close
                  </span>
                </button>

                <button
                  type="button"
                  title="Change icon"
                  onClick={() =>
                    setOpenIconPickerIdx(openIconPickerIdx === idx ? null : idx)
                  }
                  className="w-11 h-11 rounded-full bg-light-primary-container text-light-primary hover:ring-2 hover:ring-light-primary flex items-center justify-center transition-all"
                >
                  <span
                    className="material-symbols-outlined text-[24px]"
                    aria-hidden="true"
                  >
                    {amenity.icon}
                  </span>
                </button>

                <input
                  type="text"
                  value={amenity.label}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateDraft((prev) => {
                      const next = [...prev.amenities];
                      next[idx] = { ...next[idx], label: val };
                      return { ...prev, amenities: next };
                    });
                  }}
                  aria-label={`Amenity ${idx + 1} label`}
                  className="w-full text-center font-label text-label-md text-light-on-surface bg-transparent border border-dashed border-transparent hover:border-light-outline-variant focus:border-light-primary rounded px-1 py-0.5"
                />

                {openIconPickerIdx === idx && (
                  <div className="absolute left-0 top-14 z-30 w-56 p-2 bg-light-surface border border-light-outline-variant rounded-lg shadow-lg grid grid-cols-6 gap-1">
                    {AMENITY_ICON_OPTIONS.map((opt) => (
                      <button
                        key={opt.icon}
                        type="button"
                        title={opt.label}
                        onClick={() => {
                          updateDraft((prev) => {
                            const next = [...prev.amenities];
                            next[idx] = { ...next[idx], icon: opt.icon };
                            return { ...prev, amenities: next };
                          });
                          setOpenIconPickerIdx(null);
                        }}
                        className={`w-8 h-8 rounded flex items-center justify-center ${
                          amenity.icon === opt.icon
                            ? "bg-light-primary text-light-on-primary"
                            : "text-light-on-surface hover:bg-light-primary-container hover:text-light-primary"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {opt.icon}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Available Unit Configurations (Full Inline CRUD) */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Available Unit Configurations
            </h2>
            <button
              type="button"
              onClick={() =>
                updateDraft((prev) => ({
                  ...prev,
                  unitConfigs: [
                    ...prev.unitConfigs,
                    {
                      icon:
                        prev.type === "Residential"
                          ? "king_bed"
                          : "corporate_fare",
                      name:
                        prev.type === "Residential"
                          ? "3BHK Residence"
                          : "Grade-A Office Suite",
                      area: "2,500 sq. ft.",
                      availabilityLabel: prev.availabilityLabel,
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-surface text-light-primary border border-light-primary hover:bg-light-primary-container font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Add Unit Configuration</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {draft.unitConfigs.map((unit, idx) => (
              <div
                key={idx}
                className="border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-2.5 bg-light-surface"
              >
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={unit.icon}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateDraft((prev) => {
                        const next = [...prev.unitConfigs];
                        next[idx] = { ...next[idx], icon: val };
                        return { ...prev, unitConfigs: next };
                      });
                    }}
                    className="font-body text-body-sm px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface"
                  >
                    {UNIT_ICON_OPTIONS.map((opt) => (
                      <option key={opt.icon} value={opt.icon}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((prev) => ({
                        ...prev,
                        unitConfigs: prev.unitConfigs.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-light-error hover:bg-light-error-container p-1 rounded"
                    aria-label="Remove unit configuration"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      delete
                    </span>
                  </button>
                </div>

                <input
                  type="text"
                  value={unit.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateDraft((prev) => {
                      const next = [...prev.unitConfigs];
                      next[idx] = { ...next[idx], name: val };
                      return { ...prev, unitConfigs: next };
                    });
                  }}
                  placeholder="Unit Name (e.g. 3BHK Residence)"
                  className="font-title text-title-md text-light-on-surface border border-light-outline-variant focus:border-light-primary rounded px-2.5 py-1.5"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={unit.area}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateDraft((prev) => {
                        const next = [...prev.unitConfigs];
                        next[idx] = { ...next[idx], area: val };
                        return { ...prev, unitConfigs: next };
                      });
                    }}
                    placeholder="1,900 sq. ft."
                    className="font-body text-body-sm tabular-nums text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary rounded px-2.5 py-1"
                  />
                  <input
                    type="text"
                    value={unit.availabilityLabel}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateDraft((prev) => {
                        const next = [...prev.unitConfigs];
                        next[idx] = { ...next[idx], availabilityLabel: val };
                        return { ...prev, unitConfigs: next };
                      });
                    }}
                    placeholder="Rent · Buy · Managed"
                    className="font-label text-label-sm text-light-primary border border-light-outline-variant focus:border-light-primary rounded px-2.5 py-1"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map Configuration Modal */}
      {mapModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-gutter-lg"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMapModalOpen(false);
          }}
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-xl max-w-3xl w-full overflow-hidden shadow-lg flex flex-col">
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Map Configuration &amp; Preview
              </h3>
              <button
                type="button"
                onClick={() => setMapModalOpen(false)}
                className="w-9 h-9 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>
            </div>
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Google Maps Embed URL
                </span>
                <input
                  type="url"
                  value={draft.mapEmbedUrl || ""}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      mapEmbedUrl: e.target.value,
                    }))
                  }
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  className="w-full px-3 py-2 rounded border border-light-outline-variant font-body text-body-sm focus:border-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Landmark &amp; Commute Note
                </span>
                <input
                  type="text"
                  value={draft.mapLandmarkNote}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      mapLandmarkNote: e.target.value,
                    }))
                  }
                  placeholder="Near Golf Course Road Rapid Metro · 12 min to DLF Cyber City"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant font-body text-body-sm focus:border-light-primary"
                />
              </label>

              {draft.mapEmbedUrl ? (
                <iframe
                  src={draft.mapEmbedUrl}
                  title="Map Preview"
                  loading="lazy"
                  className="w-full h-64 rounded-lg border border-light-outline-variant"
                />
              ) : (
                <img
                  src="/images/dlf-park-place-map.webp"
                  alt="Default map preview"
                  className="w-full h-64 object-cover rounded-lg border border-light-outline-variant"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sticky Floating Save & Publish Bar */}
      {(isDirty || toast) && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl bg-light-surface border border-light-outline-variant rounded-xl shadow-lg px-gutter-lg py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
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
                  {isNew
                    ? "Creating new property"
                    : "You have unsaved changes"}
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
                  setDraft(initialProperty);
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
              className="inline-flex items-center gap-2 px-5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover disabled:opacity-50 font-label text-label-lg transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                {saving ? "hourglass_top" : "publish"}
              </span>
              <span>
                {saving ? "Publishing..." : "Save & Publish Changes"}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Suppress unused import warning on SITE_INFO if needed */}
      <span className="sr-only">{SITE_INFO.brandName}</span>
    </div>
  );
}
