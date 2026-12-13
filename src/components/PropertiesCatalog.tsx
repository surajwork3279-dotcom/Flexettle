"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CORRIDORS,
  PROPERTIES,
  type AvailabilityMode,
  type CorridorItem,
  type PropertyCategory,
  type PropertyItem,
} from "@/data/flexettle";
import { PropertyPrice } from "@/components/CurrencyContext";

export function PropertiesCatalog({
  properties = PROPERTIES,
  corridors = CORRIDORS,
}: {
  properties?: PropertyItem[];
  corridors?: CorridorItem[];
}) {
  const searchParams = useSearchParams();
  const initialCorridor = searchParams.get("corridor") || "all";

  const [availability, setAvailability] = useState<"all" | AvailabilityMode>("all");
  const [category, setCategory] = useState<"all" | PropertyCategory>("all");
  const [corridor, setCorridor] = useState<string>(initialCorridor);

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      if (availability !== "all" && !p.availability.includes(availability)) {
        return false;
      }
      if (category !== "all" && p.type !== category) {
        return false;
      }
      if (corridor !== "all" && p.corridorSlug !== corridor) {
        return false;
      }
      return true;
    });
  }, [properties, availability, category, corridor]);

  const activeCorridorObj = corridors.find((c) => c.slug === corridor);

  return (
    <main id="top" className="flex-1">
      {/* Page Hero */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span
              role="status"
              className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container"
            >
              <span className="font-label text-label-md tabular-nums">
                {properties.length} Verified Gurugram Listings
              </span>
            </span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h1 className="font-headline text-headline-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                Verified Residences &amp; Commercial Hubs
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                Explore institutional Grade-A office parks and luxury executive
                residences across Golf Course Road, Cyber City, MG Road, Golf
                Course Extension, HUDA City Centre, and NH-48.
              </p>
            </div>
            <Link
              href="/#contact"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover transition-colors duration-state-change shrink-0 w-fit"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                videocam
              </span>
              <span className="font-label text-label-lg">
                Request Custom Shortlist
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Filter Bar & Grid */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-xl">
          {/* Controls */}
          <div className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              {/* Availability Filter */}
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Availability filter">
                {(
                  [
                    { key: "all", label: "All Modes" },
                    { key: "rent", label: "Rent" },
                    { key: "buy", label: "Buy" },
                    { key: "managed", label: "Managed" },
                  ] as const
                ).map((item) => {
                  const active = availability === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setAvailability(item.key)}
                      className={
                        active
                          ? "px-4 py-2 rounded border border-light-primary bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change"
                          : "px-4 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary font-label text-label-lg transition-colors duration-state-change"
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Property Type Filter */}
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Property type filter">
                {(
                  [
                    { key: "all", label: "All Types" },
                    { key: "Residential", label: "Residential" },
                    { key: "Commercial / Office", label: "Commercial / Office" },
                  ] as const
                ).map((item) => {
                  const active = category === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(item.key)}
                      className={
                        active
                          ? "px-4 py-2 rounded border border-light-primary bg-light-primary-container text-light-on-primary-container font-label text-label-md transition-colors duration-state-change"
                          : "px-4 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary font-label text-label-md transition-colors duration-state-change"
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Corridor Pills */}
            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase mr-1">
                Corridor:
              </span>
              <button
                type="button"
                onClick={() => setCorridor("all")}
                className={
                  corridor === "all"
                    ? "px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-md transition-colors duration-state-change"
                    : "px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary font-label text-label-md transition-colors duration-state-change"
                }
              >
                All Locations ({properties.length})
              </button>
              {corridors.filter((c) => c.count > 0).map((c) => {
                const active = corridor === c.slug;
                return (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setCorridor(c.slug)}
                    className={
                      active
                        ? "px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-md tabular-nums transition-colors duration-state-change"
                        : "px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary font-label text-label-md tabular-nums transition-colors duration-state-change"
                    }
                  >
                    {c.name} ({c.count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Summary */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              Showing <strong className="text-light-on-surface">{filtered.length}</strong>{" "}
              {filtered.length === 1 ? "property" : "properties"}
              {activeCorridorObj ? ` in ${activeCorridorObj.name}` : " across Gurugram"}
            </span>
            {(availability !== "all" || category !== "all" || corridor !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setAvailability("all");
                  setCategory("all");
                  setCorridor("all");
                }}
                className="font-label text-label-md text-light-primary hover:underline"
              >
                Reset all filters
              </button>
            )}
          </div>

          {/* Property Cards Grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {filtered.map((property, idx) => (
                <article
                  key={property.slug}
                  className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden flex flex-col justify-between transition-colors duration-state-change"
                >
                  <div>
                    <Link href={`/properties/${property.slug}`} className="block">
                      <img
                        src={property.heroImage.src}
                        alt={property.heroImage.alt}
                        width={640}
                        height={440}
                        loading={idx < 3 ? "eager" : "lazy"}
                        fetchPriority={idx === 0 ? "high" : undefined}
                        decoding="async"
                        className="w-full h-64 sm:h-72 object-cover"
                      />
                    </Link>
                    <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-light-primary uppercase">
                          {property.type}
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          {property.availabilityLabel}
                        </span>
                      </div>
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        <Link
                          href={`/properties/${property.slug}`}
                          className="hover:text-light-primary transition-colors duration-state-change"
                        >
                          {property.name}
                        </Link>
                      </h2>
                      <div className="flex items-start gap-1.5 text-light-on-surface-variant">
                        <span
                          className="material-symbols-outlined text-[16px] text-light-primary mt-0.5 shrink-0"
                          aria-hidden="true"
                        >
                          location_on
                        </span>
                        <span className="font-body text-body-sm">
                          {property.location}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {property.specs}
                      </p>
                    </div>
                  </div>
                  <div className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                    <PropertyPrice
                      property={property}
                      mode={availability === "all" ? "rent" : availability}
                      priceClassName="font-headline text-title-md text-light-on-surface tabular-nums"
                    />
                    <Link
                      href={`/properties/${property.slug}`}
                      className="inline-flex items-center gap-1 font-label text-label-lg text-light-primary hover:text-light-primary-hover shrink-0"
                    >
                      <span>View</span>
                      <span
                        className="material-symbols-outlined text-[16px]"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  location_searching
                </span>
              </div>
              <div className="flex flex-col gap-1 max-w-lg">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Off-Market Inventory Available on Request
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {activeCorridorObj
                    ? `${activeCorridorObj.name} currently has private off-market commercial and residential mandates managed directly by our Gurugram advisory desk.`
                    : "No properties match the selected filter combination."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <Link
                  href="/#contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-label text-label-lg"
                >
                  Request Private Mandate
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setAvailability("all");
                    setCategory("all");
                    setCorridor("all");
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary font-label text-label-lg"
                >
                  View All {properties.length} Listings
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
