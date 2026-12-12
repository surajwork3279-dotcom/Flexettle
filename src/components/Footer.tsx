import Link from "next/link";
import { SITE_INFO } from "@/data/flexettle";

export function Footer() {
  return (
    <footer className="bg-light-surface-container-low border-t border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-headline text-title-lg text-light-on-surface">
              {SITE_INFO.brandName}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {SITE_INFO.legalEntity}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
            Corporate Real Estate &amp; Hospitality Advisory in Gurgaon (Delhi
            NCR). Workspaces, executive residences, and asset monetization since
            2022.
          </p>
          <div className="flex flex-wrap items-center gap-3 text-body-sm text-light-primary">
            <a
              href={SITE_INFO.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              LinkedIn
            </a>
            <a
              href={SITE_INFO.socials.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Facebook
            </a>
            <a
              href={SITE_INFO.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Instagram
            </a>
            <a
              href={SITE_INFO.socials.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              X
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
            Offices
          </span>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            <strong className="text-light-on-surface">Corporate Office:</strong>
            <br />
            {SITE_INFO.corporateOffice}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            <strong className="text-light-on-surface">Registered Office:</strong>
            <br />
            {SITE_INFO.registeredOffice}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
            Expat &amp; Core Desks
          </span>
          <Link
            href="/services/property-agent-for-japanese"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
          >
            Property Agent for Japanese
          </Link>
          <Link
            href="/services/property-agent-for-koreans"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
          >
            Property Agent for Koreans
          </Link>
          <Link
            href="/services/corporate-office-leasing-workspace-advisory"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
          >
            Corporate Office Leasing
          </Link>
          <Link
            href="/services/serviced-apartments-guesthouse"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
          >
            Serviced Apartments
          </Link>
          <Link
            href="/services/managed-offices-coworking"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
          >
            Managed Offices &amp; Coworking
          </Link>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
            Key Locations
          </span>
          <Link
            href="/properties?corridor=golf-course-road"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
          >
            Golf Course Road
          </Link>
          <Link
            href="/properties/dlf-cyber-city"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
          >
            DLF Cyber City
          </Link>
          <Link
            href="/properties?corridor=mg-road"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
          >
            MG Road &amp; HUDA City Centre
          </Link>
          <Link
            href="/properties?corridor=golf-course-extension"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
          >
            Golf Course Extension
          </Link>
          <Link
            href="/properties?corridor=udyog-vihar"
            className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
          >
            Udyog Vihar &amp; Manesar
          </Link>
        </div>
      </div>

      <div className="border-t border-light-outline-variant py-gutter-md px-gutter-lg lg:px-page-margin max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          © 2026 Flexettle ({SITE_INFO.legalEntity}). All rights reserved.
        </span>
        <div className="flex items-center gap-4 font-body text-body-sm text-light-on-surface-variant">
          <Link href="/contact" className="hover:text-light-primary">
            Contact Us
          </Link>
          <span>Gurgaon · Delhi NCR, India</span>
        </div>
      </div>
    </footer>
  );
}
