"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  SITE_INFO,
  type AvailabilityMode,
  type PropertyItem,
} from "@/data/flexettle";
import { PropertyPrice } from "@/components/CurrencyContext";

export function PropertyDetailView({ property }: { property: PropertyItem }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [pricingMode, setPricingMode] = useState<AvailabilityMode>(
    property.availability[0] ?? "rent"
  );

  const gallery = property.gallery;

  const stepLightbox = useCallback(
    (delta: -1 | 1) => {
      setLightboxIndex((prev) => {
        if (prev === null || gallery.length === 0) return null;
        return (prev + delta + gallery.length) % gallery.length;
      });
    },
    [gallery.length]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMapOpen(false);
        setLightboxIndex(null);
      } else if (lightboxIndex !== null && event.key === "ArrowRight") {
        stepLightbox(1);
      } else if (lightboxIndex !== null && event.key === "ArrowLeft") {
        stepLightbox(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, stepLightbox]);

  const mainImage = gallery[activeIndex] ?? gallery[0];

  const sideIndices = gallery
    .map((_, idx) => idx)
    .filter((idx) => idx !== activeIndex)
    .slice(0, 3);

  const locationShort = property.location.split(",")[0];
  const lightboxItem =
    lightboxIndex !== null ? gallery[lightboxIndex] : undefined;

  return (
    <main id="top" className="flex-1">
      {/* Property Header & Gallery Showcase */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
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
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  map
                </span>
                <span>Map View</span>
              </button>

              <a
                href="#property-cta"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  videocam
                </span>
                <span>Book Video Call</span>
              </a>
            </div>
          </div>

          {/* Dominant Visual Gallery Grid (Click any photo to open Lightbox) */}
          {gallery.length === 1 ? (
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              aria-label={`Open ${mainImage.alt} in full-screen lightbox`}
              className="group relative border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low text-left cursor-pointer"
            >
              <img
                src={mainImage.src}
                alt={mainImage.alt}
                width={1200}
                height={720}
                fetchPriority="high"
                decoding="async"
                className="w-full h-80 lg:h-[460px] object-cover group-hover:opacity-95 transition-opacity duration-state-change"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface border border-light-outline-variant font-label text-label-md text-light-on-surface shadow-ambient">
                <span className="material-symbols-outlined text-[16px] text-light-primary">
                  fullscreen
                </span>
                <span>View Photo</span>
              </span>
            </button>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(activeIndex)}
                  aria-label={`Open ${mainImage.alt} in full-screen lightbox`}
                  className="group relative lg:col-span-7 border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low text-left cursor-pointer"
                >
                  <img
                    src={mainImage.src}
                    alt={mainImage.alt}
                    width={900}
                    height={600}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-80 lg:h-[460px] object-cover group-hover:opacity-95 transition-opacity duration-state-change"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface border border-light-outline-variant font-label text-label-md text-light-on-surface shadow-ambient">
                    <span className="material-symbols-outlined text-[16px] text-light-primary">
                      fullscreen
                    </span>
                    <span className="tabular-nums">
                      {activeIndex + 1} / {gallery.length}
                    </span>
                  </span>
                </button>
                <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-gutter-md">
                  {sideIndices[0] !== undefined && (
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(sideIndices[0])}
                      aria-label={`Open ${gallery[sideIndices[0]].alt} in full-screen lightbox`}
                      className="border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low cursor-pointer"
                    >
                      <img
                        src={gallery[sideIndices[0]].src}
                        alt={gallery[sideIndices[0]].alt}
                        width={600}
                        height={400}
                        decoding="async"
                        className="w-full h-40 lg:h-[222px] object-cover hover:opacity-95 transition-opacity duration-state-change"
                      />
                    </button>
                  )}
                  {sideIndices.length > 1 && (
                    <div className="grid grid-cols-2 gap-gutter-md">
                      {sideIndices.slice(1, 3).map((imgIdx) => (
                        <button
                          key={gallery[imgIdx].src}
                          type="button"
                          onClick={() => setLightboxIndex(imgIdx)}
                          aria-label={`Open ${gallery[imgIdx].alt} in full-screen lightbox`}
                          className="border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low cursor-pointer"
                        >
                          <img
                            src={gallery[imgIdx].src}
                            alt={gallery[imgIdx].alt}
                            width={400}
                            height={300}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-40 lg:h-[222px] object-cover hover:opacity-95 transition-opacity duration-state-change"
                          />
                        </button>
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
                        aria-label={`Preview photo ${idx + 1} of ${gallery.length}`}
                        className={
                          isSelected
                            ? "shrink-0 w-24 h-16 rounded-md overflow-hidden border-2 border-light-primary"
                            : "shrink-0 w-24 h-16 rounded-md overflow-hidden border border-light-outline-variant hover:border-light-primary opacity-80 hover:opacity-100 transition-all duration-state-change"
                        }
                      >
                        <img
                          src={item.src}
                          alt={item.alt}
                          width={96}
                          height={64}
                          loading="lazy"
                          decoding="async"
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
          <div className="grid grid-cols-2 md:grid-cols-5 gap-gutter-md p-6 bg-light-surface-container-low border border-light-outline-variant rounded-lg">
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
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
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
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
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
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Available Unit Configurations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {property.unitConfigs.map((unit) => (
              <div
                key={`${unit.name}-${unit.area}`}
                className="border border-light-outline-variant rounded-lg p-6 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      {unit.icon}
                    </span>
                  </div>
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
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm">
          <div className="border border-light-outline-variant rounded-lg p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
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
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  videocam
                </span>
                <span>Book Video Call</span>
              </Link>

              <a
                href={`mailto:${SITE_INFO.email}?subject=${encodeURIComponent(`${property.name} Inquiry`)}`}
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  mail
                </span>
                <span>Email Advisory</span>
              </a>

              <a
                href={SITE_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:border-light-primary hover:text-light-primary text-light-on-surface border border-light-outline-variant px-4 py-2.5 min-h-11 font-label text-label-lg tabular-nums transition-colors duration-state-change ease-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary"
                  aria-hidden="true"
                >
                  call
                </span>
                <span>{SITE_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Lightbox Modal */}
      {lightboxItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${property.name} photo gallery lightbox`}
          className="fixed inset-0 z-50 bg-light-on-surface/85 flex items-center justify-center p-5 sm:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-5xl w-full overflow-hidden shadow-ambient flex flex-col">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-label-sm text-light-primary tabular-nums shrink-0">
                  {lightboxIndex + 1} / {gallery.length}
                </span>
                <span className="font-title text-title-md text-light-on-surface truncate">
                  {lightboxItem.alt}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close photo lightbox"
                onClick={() => setLightboxIndex(null)}
                className="inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors duration-state-change shrink-0"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>

            <div className="relative bg-light-surface-container-low flex items-center justify-center p-4">
              <img
                src={lightboxItem.src}
                alt={lightboxItem.alt}
                width={1200}
                height={800}
                decoding="async"
                className="max-h-[72vh] w-full object-contain rounded-md"
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => stepLightbox(-1)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-light-surface border border-light-outline-variant hover:border-light-primary text-light-on-surface hover:text-light-primary shadow-ambient flex items-center justify-center transition-colors duration-state-change"
                  >
                    <span
                      className="material-symbols-outlined text-[22px]"
                      aria-hidden="true"
                    >
                      chevron_left
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => stepLightbox(1)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-light-surface border border-light-outline-variant hover:border-light-primary text-light-on-surface hover:text-light-primary shadow-ambient flex items-center justify-center transition-colors duration-state-change"
                  >
                    <span
                      className="material-symbols-outlined text-[22px]"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Map View Modal */}
      {mapOpen && (
        <div
          id="map-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="map-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-5 sm:p-gutter-lg"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMapOpen(false);
          }}
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-3xl w-full overflow-hidden shadow-ambient flex flex-col">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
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
                className="inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>
            <div className="p-6 flex flex-col gap-gutter-md">
              {property.mapEmbedUrl ? (
                <iframe
                  src={property.mapEmbedUrl}
                  title={`Map showing ${property.name} in ${property.location}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-80 rounded-md border border-light-outline-variant"
                />
              ) : (
                <img
                  src="/images/dlf-park-place-map.webp"
                  alt={`Map showing ${property.name} in ${property.location}`}
                  width={800}
                  height={500}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-72 object-cover rounded-md border border-light-outline-variant"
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
