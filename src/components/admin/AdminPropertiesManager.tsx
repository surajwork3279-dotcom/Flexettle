"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CORRIDORS,
  type PropertyCategory,
  type PropertyItem,
} from "@/data/flexettle";
import { PropertyWysiwygEditor } from "./PropertyWysiwygEditor";

interface AdminPropertiesManagerProps {
  properties: PropertyItem[];
  onRefresh: () => Promise<void>;
}

function createBlankProperty(nextId: number): PropertyItem {
  return {
    id: nextId,
    slug: "",
    name: "",
    type: "Commercial / Office",
    availability: ["rent", "buy", "managed"],
    availabilityLabel: "Rent · Buy · Managed",
    location: "Golf Course Road, Gurgaon",
    corridor: "Golf Course Road",
    corridorSlug: "golf-course-road",
    startingPriceInr: "On Request",
    priceDisplay: "Price on Request",
    modePrices: {},
    specs: "Grade-A Corporate Floor",
    layouts: "Warm Shell & Managed Suites",
    areaRange: "2,500 – 15,000 sq. ft.",
    estateSummary: "Verified Gurgaon Asset",
    shortDescription: "Prime corporate real estate space in Gurgaon.",
    fullDescription: ["Prime corporate real estate space in Gurgaon."],
    alternatives: [],
    mapLandmarkNote: "Prime Gurgaon Business Corridor",
    mapQuery: "Golf+Course+Road+Gurgaon",
    mapEmbedUrl: "",
    heroImage: {
      src: "/images/hero-cyber-city.webp",
      alt: "New Property Cover",
    },
    gallery: [
      {
        src: "/images/hero-cyber-city.webp",
        alt: "New Property Cover",
      },
    ],
    amenities: [
      { icon: "corporate_fare", label: "Grade-A Building" },
      { icon: "bolt", label: "Power Backup" },
      { icon: "shield", label: "24/7 Security" },
      { icon: "local_parking", label: "Dedicated Parking" },
    ],
    unitConfigs: [
      {
        icon: "corporate_fare",
        name: "Executive Office Suite",
        area: "2,500 sq. ft.",
        availabilityLabel: "Rent · Buy · Managed",
      },
    ],
  };
}

export function AdminPropertiesManager({
  properties,
  onRefresh,
}: AdminPropertiesManagerProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | PropertyCategory
  >("all");
  const [corridorFilter, setCorridorFilter] = useState<string>("all");
  const [editing, setEditing] = useState<{
    property: PropertyItem;
    isNew: boolean;
  } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<PropertyItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return properties.filter((p) => {
      if (categoryFilter !== "all" && p.type !== categoryFilter) return false;
      if (corridorFilter !== "all" && p.corridorSlug !== corridorFilter)
        return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    });
  }, [properties, search, categoryFilter, corridorFilter]);

  const handleDelete = async (prop: PropertyItem) => {
    setDeleting(true);
    setBanner(null);
    try {
      const res = await fetch(
        `/api/admin/properties/${encodeURIComponent(prop.slug)}`,
        { method: "DELETE" }
      );
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Failed to delete property.");
      }
      setConfirmDelete(null);
      await onRefresh();
      setBanner({
        type: "success",
        text: `Deleted "${prop.name}" and synced live website.`,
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
      <PropertyWysiwygEditor
        initialProperty={editing.property}
        isNew={editing.isNew}
        onBack={() => setEditing(null)}
        onSaved={async (saved) => {
          await onRefresh();
          setEditing({ property: saved, isNew: false });
        }}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
            Live Portfolio CMS
          </span>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Manage Properties ({properties.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            const nextId =
              properties.reduce((m, p) => Math.max(m, p.id || 0), 0) + 1;
            setEditing({
              property: createBlankProperty(nextId),
              isNew: true,
            });
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add New Property</span>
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

      {/* Search & Filters */}
      <div className="bg-light-surface border border-light-outline-variant rounded-xl p-gutter-md flex flex-wrap items-center gap-gutter-md">
        <div className="flex-1 min-w-[220px] relative">
          <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2">
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by property name, sector, or slug..."
            className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface focus:border-light-primary"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as "all" | PropertyCategory)
          }
          className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface focus:border-light-primary"
        >
          <option value="all">All Types</option>
          <option value="Residential">Residential</option>
          <option value="Commercial / Office">Commercial / Office</option>
        </select>

        <select
          value={corridorFilter}
          onChange={(e) => setCorridorFilter(e.target.value)}
          className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-sm text-light-on-surface focus:border-light-primary"
        >
          <option value="all">All Corridors</option>
          {CORRIDORS.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Properties Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
        {filtered.map((prop) => (
          <article
            key={prop.slug}
            className="bg-light-surface border border-light-outline-variant rounded-xl overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative">
                <img
                  src={prop.heroImage.src}
                  alt={prop.heroImage.alt}
                  className="w-full h-48 object-cover"
                />
                <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-sm text-light-on-surface tabular-nums">
                  {prop.gallery.length}{" "}
                  {prop.gallery.length === 1 ? "photo" : "photos"}
                </span>
              </div>
              <div className="p-gutter-md flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-primary uppercase">
                    {prop.type}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {prop.availabilityLabel}
                  </span>
                </div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  {prop.name}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {prop.location}
                </p>
                <span className="font-headline text-title-md text-light-on-surface tabular-nums pt-1">
                  {prop.priceDisplay}
                </span>
              </div>
            </div>

            <div className="px-gutter-md py-3 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setEditing({ property: prop, isNew: false })}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-label text-label-md"
              >
                <span className="material-symbols-outlined text-[16px]">
                  edit
                </span>
                <span>Edit WYSIWYG</span>
              </button>

              <div className="flex items-center gap-1.5">
                <Link
                  href={`/properties/${prop.slug}`}
                  target="_blank"
                  title="View live property page"
                  className="w-8 h-8 rounded border border-light-outline-variant bg-light-surface flex items-center justify-center text-light-on-surface-variant hover:border-light-primary hover:text-light-primary"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    open_in_new
                  </span>
                </Link>
                <button
                  type="button"
                  title={`Delete ${prop.name}`}
                  onClick={() => setConfirmDelete(prop)}
                  className="w-8 h-8 rounded border border-light-outline-variant bg-light-surface flex items-center justify-center text-light-error hover:border-light-error hover:bg-light-error-container"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    delete
                  </span>
                </button>
              </div>
            </div>
          </article>
        ))}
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
              Delete Property?
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Are you sure you want to permanently remove{" "}
              <strong className="text-light-on-surface">
                {confirmDelete.name}
              </strong>
              ? It will be removed from the live website immediately.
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
                {deleting ? "Deleting..." : "Delete Property"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
