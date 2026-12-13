"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const AUTO_COLLAPSE_MS = 5000;

const RAW_PHONE = process.env.NEXT_PUBLIC_CONTACT_PHONE || "+919899557876";
const RAW_WHATSAPP =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919899557876";

const WA_DIGITS = RAW_WHATSAPP.replace(/[^0-9]/g, "") || "919899557876";
const TEL_HREF = RAW_PHONE.startsWith("+")
  ? `tel:${RAW_PHONE.replace(/\s+/g, "")}`
  : `tel:+${RAW_PHONE.replace(/[^0-9]/g, "")}`;

const WHATSAPP_HREF = `https://wa.me/${WA_DIGITS}?text=Hi%20there%2C%20I%20want%20to%20know%20about%20your%20services!`;

export function FloatingContactWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startAutoCollapse = useCallback(() => {
    clearTimer();
    timerRef.current = setTimeout(() => {
      setOpen(false);
      timerRef.current = null;
    }, AUTO_COLLAPSE_MS);
  }, [clearTimer]);

  const collapse = useCallback(() => {
    clearTimer();
    setOpen(false);
  }, [clearTimer]);

  const toggleOpen = () => {
    if (open) {
      collapse();
    } else {
      setOpen(true);
      startAutoCollapse();
    }
  };

  // Cleanup timer on unmount, Escape key, or route change
  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  useEffect(() => {
    collapse();
  }, [pathname, collapse]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") collapse();
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        collapse();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [open, collapse]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        if (open) clearTimer();
      }}
      onMouseLeave={() => {
        if (open) startAutoCollapse();
      }}
      className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3"
    >
      {/* Expanded Stacked Child Action Buttons */}
      <div
        id="floating-contact-actions"
        aria-hidden={!open}
        className={`flex flex-col items-end gap-3 ${
          open ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {/* Child 1: WhatsApp (50ms stagger on open, immediate on close) */}
        <a
          href={WHATSAPP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={open ? 0 : -1}
          aria-label="Chat with Flexettle on WhatsApp"
          onClick={() => collapse()}
          className={`group flex items-center gap-2.5 transition-all duration-surface-enter ease-surface-enter ${
            open
              ? "opacity-100 translate-y-0 scale-100 delay-[50ms] pointer-events-auto"
              : "opacity-0 translate-y-3 scale-90 delay-0 pointer-events-none"
          }`}
        >
          <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md shadow-sm group-hover:border-light-primary transition-colors duration-state-change">
            WhatsApp
          </span>
          <span className="w-12 h-12 rounded-full bg-light-surface border border-light-outline-variant group-hover:border-light-primary shadow-sm flex items-center justify-center text-[#25D366] transition-colors duration-state-change">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 32 32"
              className="w-6 h-6 fill-current"
              aria-hidden="true"
            >
              <path d="M16.002 3.2C8.94 3.2 3.2 8.94 3.2 16.002c0 2.26.59 4.467 1.712 6.41L3.1 28.9l6.654-1.745a12.74 12.74 0 0 0 6.248 1.635h.005c7.06 0 12.801-5.74 12.801-12.801 0-3.42-1.333-6.635-3.752-9.054A12.72 12.72 0 0 0 16.002 3.2zm0 23.43h-.004a10.6 10.6 0 0 1-5.408-1.482l-.388-.23-3.949 1.036 1.054-3.85-.252-.402a10.58 10.58 0 0 1-1.622-5.66c0-5.857 4.765-10.622 10.625-10.622 2.837 0 5.504 1.106 7.51 3.112a10.56 10.56 0 0 1 3.112 7.515c-.002 5.858-4.767 10.622-10.678 10.622zm5.826-7.956c-.319-.16-1.89-.932-2.183-1.039-.292-.106-.505-.16-.718.16-.213.319-.824 1.039-1.01 1.252-.186.213-.372.24-.691.08-.32-.16-1.348-.497-2.568-1.585-.95-.847-1.591-1.893-1.778-2.212-.186-.32-.02-.493.14-.652.144-.143.32-.372.479-.558.16-.186.213-.319.319-.532.106-.213.053-.399-.027-.558-.08-.16-.718-1.73-.984-2.369-.259-.622-.522-.538-.718-.548l-.612-.01c-.213 0-.558.08-.851.399-.292.319-1.117 1.091-1.117 2.662s1.143 3.088 1.303 3.301c.16.213 2.25 3.435 5.451 4.817.761.329 1.356.525 1.819.672.765.243 1.461.209 2.011.127.614-.092 1.89-.773 2.156-1.519.266-.746.266-1.385.186-1.519-.08-.133-.292-.213-.612-.372z" />
            </svg>
          </span>
        </a>

        {/* Child 2: Phone Call (immediate on open, 50ms stagger on close) */}
        <a
          href={TEL_HREF}
          tabIndex={open ? 0 : -1}
          aria-label="Call Flexettle advisory desk"
          onClick={() => collapse()}
          className={`group flex items-center gap-2.5 transition-all duration-surface-enter ease-surface-enter ${
            open
              ? "opacity-100 translate-y-0 scale-100 delay-0 pointer-events-auto"
              : "opacity-0 translate-y-3 scale-90 delay-[50ms] pointer-events-none"
          }`}
        >
          <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md shadow-sm group-hover:border-light-primary transition-colors duration-state-change">
            Call Us
          </span>
          <span className="w-12 h-12 rounded-full bg-light-surface border border-light-outline-variant group-hover:border-light-primary shadow-sm flex items-center justify-center text-light-primary transition-colors duration-state-change">
            <span
              className="material-symbols-outlined text-[22px]"
              aria-hidden="true"
            >
              call
            </span>
          </span>
        </a>
      </div>

      {/* Primary Trigger FAB (3-Dots -> Close) */}
      <button
        type="button"
        onClick={toggleOpen}
        aria-label="Contact options"
        aria-expanded={open}
        aria-controls="floating-contact-actions"
        className="w-14 h-14 rounded-full bg-light-primary hover:bg-light-primary-hover text-light-on-primary shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary flex items-center justify-center transition-colors duration-state-change ease-state-change"
      >
        <span
          className={`material-symbols-outlined text-[26px] transition-transform duration-state-change ease-state-change ${
            open ? "rotate-90" : "rotate-0"
          }`}
          aria-hidden="true"
        >
          {open ? "close" : "more_vert"}
        </span>
      </button>
    </div>
  );
}
