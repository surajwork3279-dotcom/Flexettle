"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PROPERTIES, type PropertyItem } from "@/data/flexettle";

const HERO_SLUGS = [
  "dlf-cyber-city",
  "dlf-park-place",
  "dlf-the-crest",
  "unitech-global-business-park",
  "suncity-platinum-towers",
  "dlf-magnolias",
];

export function HeroPropertyCarousel({
  properties = PROPERTIES,
}: {
  properties?: PropertyItem[];
}) {
  const heroProperties = (() => {
    const preferred = HERO_SLUGS.map((slug) =>
      properties.find((p) => p.slug === slug)
    ).filter((p): p is PropertyItem => Boolean(p));
    return preferred.length > 0 ? preferred : properties.slice(0, 6);
  })();

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || heroProperties.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % heroProperties.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [paused, heroProperties.length]);

  const current = heroProperties[index % heroProperties.length];
  if (!current) return null;

  return (
    <div
      className="bg-light-surface border border-light-outline-variant rounded-lg overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Link href={`/properties/${current.slug}`} className="block relative">
        <img
          key={current.slug}
          src={current.heroImage.src}
          alt={current.heroImage.alt}
          width={800}
          height={540}
          fetchPriority="high"
          decoding="async"
          className="w-full h-80 lg:h-96 object-cover transition-opacity duration-surface-enter ease-surface-enter"
        />
      </Link>

      <div className="p-gutter-md bg-light-surface border-t border-light-outline-variant flex items-center justify-between gap-gutter-md">
        <Link
          href={`/properties/${current.slug}`}
          className="flex flex-col min-w-0 group"
        >
          <span className="font-title text-title-md text-light-on-surface group-hover:text-light-primary transition-colors duration-state-change truncate">
            {current.name}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant truncate">
            {current.location}
          </span>
        </Link>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <span className="font-label text-label-md text-light-primary">
            {current.availabilityLabel}
          </span>
          <div
            role="tablist"
            aria-label="Featured hero properties"
            className="flex items-center -mr-1.5"
          >
            {heroProperties.map((prop, i) => {
              const active = i === index % heroProperties.length;
              return (
                <button
                  key={prop.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show ${prop.name}`}
                  onClick={() => setIndex(i)}
                  className="inline-flex items-center justify-center min-w-7 min-h-7 px-1 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
                >
                  <span
                    className={
                      active
                        ? "w-4 h-1.5 rounded-full bg-light-primary transition-all duration-state-change"
                        : "w-1.5 h-1.5 rounded-full bg-light-outline-variant hover:bg-light-outline transition-all duration-state-change"
                    }
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
