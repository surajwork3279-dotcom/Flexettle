"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SITE_INFO } from "@/data/flexettle";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Properties", href: "/properties" },
  { label: "About Us", href: "/about-us" },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isPropertyDetail =
    pathname.startsWith("/properties/") && pathname !== "/properties";
  const ctaHref = isPropertyDetail
    ? "#property-cta"
    : pathname === "/"
      ? "#contact"
      : "/#contact";

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Ecosystem Top Utility Bar */}
      <div className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-2 flex flex-wrap items-center justify-between gap-x-gutter-lg gap-y-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono text-label-sm text-light-on-surface-variant tracking-wider uppercase">
              FLEXETTLE ECOSYSTEM:
            </span>
            <a
              href="https://www.flexespaces.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              <span>Coworking &amp; Coliving Spaces (Flexespaces.com)</span>
              <span
                className="material-symbols-outlined text-[13px]"
                aria-hidden="true"
              >
                open_in_new
              </span>
            </a>
            <span
              className="hidden sm:inline text-light-outline-variant select-none"
              aria-hidden="true"
            >
              |
            </span>
            <a
              href="https://www.flexesquare.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              <span>Portfolio Management (Flexesquare.com)</span>
              <span
                className="material-symbols-outlined text-[13px]"
                aria-hidden="true"
              >
                open_in_new
              </span>
            </a>
          </div>

          <a
            href={SITE_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-label-sm text-light-primary hover:text-light-primary-hover tracking-wider uppercase tabular-nums transition-colors duration-state-change shrink-0"
          >
            <span
              className="material-symbols-outlined text-[14px]"
              aria-hidden="true"
            >
              chat
            </span>
            <span>WHATSAPP: {SITE_INFO.phoneDisplay}</span>
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin h-20 flex items-center justify-between gap-gutter-lg">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded bg-light-primary flex items-center justify-center text-light-on-primary">
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              domain
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-light-on-surface tracking-tight leading-none">
              {SITE_INFO.brandName}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant tracking-wider uppercase">
              {SITE_INFO.tagline}
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-gutter-xl"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "font-label text-label-lg text-light-primary border-b-2 border-light-primary py-1"
                    : "font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change py-1"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-md shrink-0">
          <a
            href={SITE_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-[18px] text-light-primary"
              aria-hidden="true"
            >
              call
            </span>
            <span className="tabular-nums">{SITE_INFO.phoneDisplay}</span>
          </a>

          <Link
            href={ctaHref}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="font-label text-label-lg">
              Schedule Consultation
            </span>
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {mobileOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-light-outline-variant bg-light-surface">
          <nav
            aria-label="Mobile Navigation"
            className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex flex-col gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={
                    active
                      ? "px-3 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg"
                      : "px-3 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-lg"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href={SITE_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 pt-3 border-t border-light-outline-variant flex items-center gap-2 px-3 py-2 font-label text-label-lg text-light-primary tabular-nums"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                call
              </span>
              <span>{SITE_INFO.phoneDisplay}</span>
            </a>
          </nav>
        </div>
      )}
    </header>
    </>
  );
}
