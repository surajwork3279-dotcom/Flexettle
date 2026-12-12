"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PROPERTIES } from "@/data/flexettle";

const HERO_SLUGS = [
  "dlf-cyber-city",
  "dlf-park-place",
  "dlf-the-crest",
  "unitech-global-business-park",
  "suncity-platinum-towers",
  "dlf-magnolias",
];

const HERO_PROPERTIES = HERO_SLUGS.map((slug) =>
  PROPERTIES.find((p) => p.slug === slug)
).filter((p): p is NonNullable<typeof p> => Boolean(p));

export function HeroPropertyCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || HERO_PROPERTIES.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_PROPERTIES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [paused]);

  const current = HERO_PROPERTIES[index];

  return (
    <div
      className="bg-light-surface border border-light-outline-variant rounded-xl overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Link href={`/properties/${current.slug}`} className="block relative">
        <img
          key={current.slug}
          src={current.heroImage.src}
          alt={current.heroImage.alt}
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
            className="flex items-center gap-1.5"
          >
            {HERO_PROPERTIES.map((prop, i) => {
              const active = i === index;
              return (
                <button
                  key={prop.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show ${prop.name}`}
                  onClick={() => setIndex(i)}
                  className={
                    active
                      ? "w-4 h-1.5 rounded-full bg-light-primary transition-all duration-state-change"
                      : "w-1.5 h-1.5 rounded-full bg-light-outline-variant hover:bg-light-outline transition-all duration-state-change"
                  }
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
