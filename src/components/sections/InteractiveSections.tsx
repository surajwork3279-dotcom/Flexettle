"use client";

import { useState } from "react";
import type { FaqSectionItem, TestimonialItem } from "@/lib/cmsTypes";

export function TestimonialsCarousel({ items }: { items: TestimonialItem[] }) {
  const [startIdx, setStartIdx] = useState(0);

  if (items.length === 0) return null;

  const canNavigate = items.length > 3;
  const visible = canNavigate
    ? [0, 1, 2].map((offset) => items[(startIdx + offset) % items.length])
    : items;

  const step = (delta: number) => {
    setStartIdx((prev) => (prev + delta + items.length) % items.length);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {canNavigate && (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous testimonials"
            className="inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary hover:text-light-primary text-light-on-surface transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              chevron_left
            </span>
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next testimonials"
            className="inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary hover:text-light-primary text-light-on-surface transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        {visible.map((item) => (
          <article
            key={item.id}
            className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <div
                  className="flex items-center gap-0.5 text-light-primary"
                  aria-label={`${item.rating ?? 5} out of 5 stars`}
                >
                  {Array.from({ length: item.rating ?? 5 }).map((_, i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      star
                    </span>
                  ))}
                </div>
                {item.tag && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                    {item.tag}
                  </span>
                )}
              </div>

              <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>

            <div className="pt-4 border-t border-light-outline-variant flex items-center gap-3">
              {item.avatarUrl ? (
                <img
                  src={item.avatarUrl}
                  alt={item.avatarAlt || item.name}
                  width={40}
                  height={40}
                  loading="lazy"
                  decoding="async"
                  className="w-10 h-10 rounded-full object-cover border border-light-outline-variant shrink-0"
                />
              ) : (
                <div
                  className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  {item.initials ||
                    item.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="font-title text-title-md text-light-on-surface truncate">
                  {item.name}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {item.role}
                </span>
                {item.location && (
                  <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                    {item.location}
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function FaqAccordionList({ items }: { items: FaqSectionItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className="rounded-md bg-light-surface border border-light-outline-variant overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span className="font-title text-title-md text-light-on-surface">
                {item.question}
              </span>
              <span
                className={`material-symbols-outlined text-[20px] text-light-primary shrink-0 transition-transform duration-state-change ${
                  isOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>
            {isOpen && (
              <div className="px-5 pb-5 pt-1 border-t border-light-outline-variant flex flex-col gap-2">
                <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                  {item.answer}
                </p>
                {item.bullets && item.bullets.length > 0 && (
                  <ul className="list-disc pl-5 flex flex-col gap-1 font-body text-body-sm text-light-on-surface-variant">
                    {item.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
