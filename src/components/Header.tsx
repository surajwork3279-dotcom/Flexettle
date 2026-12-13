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
  { label: "Blogs", href: "/blogs" },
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
    <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin h-20 flex items-center justify-between gap-4 lg:gap-6">
        <Link href="/" className="flex items-center gap-3 shrink-0 min-w-0">
          <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              domain
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-lg font-semibold tracking-tight leading-none text-light-on-surface">
              {SITE_INFO.brandName}
            </span>
            <span className="hidden sm:block font-label text-label-sm text-light-on-surface-variant tracking-wider uppercase leading-tight mt-0.5">
              {SITE_INFO.tagline}
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 shrink-0"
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
                    : "font-label text-label-lg text-light-on-surface-variant hover:text-light-primary py-1 transition-colors duration-state-change"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            href={ctaHref}
            className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-3.5 sm:px-5 py-2.5 min-h-11 sm:min-h-10 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <span className="sm:hidden">Consult</span>
            <span className="hidden sm:inline">Schedule Consultation</span>
          </Link>

          <button
            type="button"
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change shrink-0"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              {mobileOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-light-outline-variant bg-light-surface px-5 py-4">
          <nav
            aria-label="Mobile Navigation"
            className="max-w-7xl mx-auto flex flex-col gap-1.5"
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
                      ? "px-3 py-2.5 min-h-11 flex items-center rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg"
                      : "px-3 py-2.5 min-h-11 flex items-center rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-lg"
                  }
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-3 mt-2 border-t border-light-outline-variant">
              <a
                href={SITE_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:border-light-primary hover:text-light-primary text-light-on-surface border border-light-outline-variant px-4 py-2.5 min-h-11 font-label text-label-lg tabular-nums transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary"
                  aria-hidden="true"
                >
                  chat
                </span>
                <span>WhatsApp Direct ({SITE_INFO.phoneDisplay})</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
