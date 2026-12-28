"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SITE_INFO } from "@/data/flexettle";
import type {
  NavLinkItem,
  NavigationSettings,
  SiteGlobalSettings,
} from "@/lib/cmsTypes";

const DEFAULT_NAV_ITEMS: NavLinkItem[] = [
  { id: "nav_home", label: "Home", href: "/", enabled: true },
  { id: "nav_services", label: "Services", href: "/services", enabled: true },
  { id: "nav_properties", label: "Properties", href: "/properties", enabled: true },
  { id: "nav_about", label: "About Us", href: "/about-us", enabled: true },
  { id: "nav_blogs", label: "Blogs", href: "/blogs", enabled: true },
];

export function Header({
  siteGlobal,
  navigation,
}: {
  siteGlobal?: SiteGlobalSettings;
  navigation?: NavigationSettings;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = (navigation?.headerLinks || DEFAULT_NAV_ITEMS).filter(
    (item) => item.enabled
  );

  const isPropertyDetail =
    pathname.startsWith("/properties/") && pathname !== "/properties";
  const defaultCtaHref = navigation?.headerCtaHref || "/#contact";
  const ctaHref = isPropertyDetail
    ? "#property-cta"
    : pathname === "/" && defaultCtaHref === "/#contact"
      ? "#contact"
      : defaultCtaHref;

  const brandName = siteGlobal?.brandName || SITE_INFO.brandName;
  const tagline = siteGlobal?.tagline || SITE_INFO.tagline;
  const ctaLabel = navigation?.headerCtaLabel || "Schedule Consultation";
  const ctaMobileLabel = navigation?.headerCtaMobileLabel || "Consult";
  const whatsappHref = siteGlobal?.whatsappHref || SITE_INFO.whatsappHref;
  const phoneDisplay = siteGlobal?.phoneDisplay || SITE_INFO.phoneDisplay;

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
              {brandName}
            </span>
            <span className="hidden sm:block font-label text-label-sm text-light-on-surface-variant tracking-wider uppercase leading-tight mt-0.5">
              {tagline}
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 shrink-0"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            const cls = active
              ? "font-label text-label-lg text-light-primary border-b-2 border-light-primary py-1"
              : "font-label text-label-lg text-light-on-surface-variant hover:text-light-primary py-1 transition-colors duration-state-change";
            return item.openInNewTab ? (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cls}
              >
                {item.label}
              </a>
            ) : (
              <Link key={item.id} href={item.href} className={cls}>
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
            <span className="sm:hidden">{ctaMobileLabel}</span>
            <span className="hidden sm:inline">{ctaLabel}</span>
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
            {navItems.map((item) => {
              const active = isActive(item.href);
              const cls = active
                ? "px-3 py-2.5 min-h-11 flex items-center rounded bg-light-primary-container text-light-on-primary-container font-label text-label-lg"
                : "px-3 py-2.5 min-h-11 flex items-center rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-lg";
              return item.openInNewTab ? (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className={cls}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cls}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-3 mt-2 border-t border-light-outline-variant">
              <a
                href={whatsappHref}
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
                <span>WhatsApp Direct ({phoneDisplay})</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
