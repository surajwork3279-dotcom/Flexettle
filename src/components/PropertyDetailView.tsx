"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  SITE_INFO,
  type AvailabilityMode,
  type PropertyItem,
} from "@/data/flexettle";
import { PropertyPrice } from "@/components/CurrencyContext";

export function PropertyDetailView({ property }: { property: PropertyItem }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [mapOpen, setMapOpen] = useState(false);
  const [pricingMode, setPricingMode] = useState<AvailabilityMode>(
    property.availability[0] ?? "rent"
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMapOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const gallery = property.gallery;
  const mainImage = gallery[activeIndex] ?? gallery[0];

  // Pick up to 3 distinct secondary photos for the Stitch side collage
  const sideIndices = gallery
    .map((_, idx) => idx)
    .filter((idx) => idx !== activeIndex)
    .slice(0, 3);

  const locationShort = property.location.split(",")[0];

  return (
    <main id="top" className="flex-1">
      {/* Property Header & Gallery Showcase */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
          {/* Contextual Title Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <Link
                href="/properties"
                className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:text-light-primary-hover w-fit"
              >
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  arrow_back
                </span>
                <span>Back to Properties</span>
              </Link>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                  {property.name}
                </h1>
                <span
                  role="status"
                  className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container"
                >
                  <span className="font-label text-label-md">
                    {property.availabilityLabel}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-light-on-surface-variant">
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <span className="font-body text-body-md">
                  {property.location}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => setMapOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-surface text-light-primary border border-light-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  map
                </span>
                <span className="font-label text-label-lg">Map View</span>
              </button>

              <a
                href="#property-cta"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  videocam
                </span>
                <span className="font-label text-label-lg">
                  Book Video Call
                </span>
              </a>
            </div>
          </div>

          {/* Dominant Visual Gallery Grid */}
          {gallery.length === 1 ? (
            <div className="border border-light-outline-variant rounded-xl overflow-hidden bg-light-surface-container-low">
              <img
                src={mainImage.src}
                alt={mainImage.alt}
                className="w-full h-80 lg:h-[460px] object-cover"
              />
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
                <div className="lg:col-span-7 border border-light-outline-variant rounded-xl overflow-hidden bg-light-surface-container-low">
                  <img
                    src={mainImage.src}
                    alt={mainImage.alt}
                    className="w-full h-80 lg:h-[460px] object-cover"
                  />
                </div>
                <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-gutter-md">
                  {sideIndices[0] !== undefined && (
                    <div className="border border-light-outline-variant rounded-xl overflow-hidden bg-light-surface-container-low">
                      <img
                        src={gallery[sideIndices[0]].src}
                        alt={gallery[sideIndices[0]].alt}
                        onClick={() => setActiveIndex(sideIndices[0])}
                        className="w-full h-40 lg:h-[222px] object-cover cursor-pointer hover:opacity-95 transition-opacity duration-state-change"
                      />
                    </div>
                  )}
                  {sideIndices.length > 1 && (
                    <div className="grid grid-cols-2 gap-gutter-md">
                      {sideIndices.slice(1, 3).map((imgIdx) => (
                        <div
                          key={gallery[imgIdx].src}
                          className="border border-light-outline-variant rounded-xl overflow-hidden bg-light-surface-container-low"
                        >
                          <img
                            src={gallery[imgIdx].src}
                            alt={gallery[imgIdx].alt}
                            onClick={() => setActiveIndex(imgIdx)}
                            className="w-full h-40 lg:h-[222px] object-cover cursor-pointer hover:opacity-95 transition-opacity duration-state-change"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Full Photo Strip when property has > 4 real photos */}
              {gallery.length > 4 && (
                <div className="flex items-center gap-gutter-sm overflow-x-auto pb-1">
                  {gallery.map((item, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={item.src}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`View photo ${idx + 1} of ${gallery.length}`}
                        className={
                          isSelected
                            ? "shrink-0 w-24 h-16 rounded-md overflow-hidden border-2 border-light-primary"
                            : "shrink-0 w-24 h-16 rounded-md overflow-hidden border border-light-outline-variant hover:border-light-primary opacity-80 hover:opacity-100 transition-all duration-state-change"
                        }
                      >
                        <img
                          src={item.src}
                          alt={item.alt}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Compact Price & Key Specs Bar */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-gutter-md p-gutter-lg bg-light-surface-container-low border border-light-outline-variant rounded-xl">
            <div className="col-span-2 md:col-span-2 flex flex-col gap-2">
              {property.availability.length > 1 && (
                <div
                  role="group"
                  aria-label="Select pricing mode"
                  className="inline-flex items-center gap-1.5"
                >
                  {property.availability.map((m) => {
                    const active = pricingMode === m;
                    const label =
                      m === "rent" ? "Rent" : m === "buy" ? "Buy" : "Managed";
                    return (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPricingMode(m)}
                        className={
                          active
                            ? "px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-md leading-none transition-colors duration-state-change"
                            : "px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary hover:text-light-primary font-label text-label-md leading-none transition-colors duration-state-change"
                        }
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}
              <PropertyPrice
                property={property}
                mode={pricingMode}
                priceClassName="font-headline text-headline-sm text-light-on-surface tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                Layouts
              </span>
              <span className="font-title text-title-md text-light-on-surface">
                {property.layouts}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                Area
              </span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">
                {property.areaRange}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-md text-light-on-surface-variant uppercase">
                Estate
              </span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">
                {property.estateSummary}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Icon-Driven Building Amenities */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Building Amenities
            </h2>
            <span className="font-label text-label-md text-light-primary uppercase tabular-nums">
              {property.amenities.length} Verified Features
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
            {property.amenities.map((amenity) => (
              <div
                key={amenity.label}
                className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-md flex flex-col items-center text-center gap-2.5"
              >
                <div className="w-11 h-11 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center">
                  <span
                    className="material-symbols-outlined text-[24px]"
                    aria-hidden="true"
                  >
                    {amenity.icon}
                  </span>
                </div>
                <span className="font-label text-label-lg text-light-on-surface">
                  {amenity.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Unit Configurations */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Available Unit Configurations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {property.unitConfigs.map((unit) => (
              <div
                key={`${unit.name}-${unit.area}`}
                className="border border-light-outline-variant rounded-lg p-gutter-lg flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="material-symbols-outlined text-[24px] text-light-primary"
                    aria-hidden="true"
                  >
                    {unit.icon}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-light-on-surface">
                      {unit.name}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {unit.area}
                    </span>
                  </div>
                </div>
                <span className="font-label text-label-md text-light-primary text-right">
                  {unit.availabilityLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Direct Action CTA Bar */}
      <section id="property-cta" className="bg-light-surface">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm">
          <div className="border border-light-outline-variant rounded-xl p-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                {property.name} · {locationShort}
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Request Availability &amp; Floor Plans
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
              <Link
                href="/#contact"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  videocam
                </span>
                <span className="font-label text-label-lg">
                  Book Video Call
                </span>
              </Link>

              <a
                href={`mailto:${SITE_INFO.email}?subject=${encodeURIComponent(`${property.name} Inquiry`)}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-surface text-light-primary border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  mail
                </span>
                <span className="font-label text-label-lg">Email Advisory</span>
              </a>

              <a
                href={SITE_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-surface text-light-on-surface border border-light-outline-variant hover:border-light-primary transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary"
                  aria-hidden="true"
                >
                  call
                </span>
                <span className="font-label text-label-lg tabular-nums">
                  {SITE_INFO.phoneDisplay}
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Map View Modal */}
      {mapOpen && (
        <div
          id="map-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="map-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-gutter-lg"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMapOpen(false);
          }}
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-xl max-w-3xl w-full overflow-hidden shadow-lg flex flex-col">
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-[20px] text-light-primary"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <h3
                  id="map-modal-title"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  {property.name} · {property.location}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close map modal"
                onClick={() => setMapOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              {property.mapEmbedUrl ? (
                <iframe
                  src={property.mapEmbedUrl}
                  title={`Map showing ${property.name} in ${property.location}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-80 rounded-lg border border-light-outline-variant"
                />
              ) : (
                <img
                  src="/images/dlf-park-place-map.webp"
                  alt={`Map showing ${property.name} in ${property.location}`}
                  className="w-full h-72 object-cover rounded-lg border border-light-outline-variant"
                />
              )}
              <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {property.mapLandmarkNote}
                </span>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${property.mapQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-light-primary-hover"
                >
                  <span>Open in Google Maps</span>
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    open_in_new
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
