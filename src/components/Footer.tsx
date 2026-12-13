import Link from "next/link";
import { SITE_INFO } from "@/data/flexettle";

export function Footer() {
  return (
    <footer className="bg-light-surface border-t border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin pt-16 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Column 1: Associate With Us */}
          <div className="flex flex-col gap-3.5">
            <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
              Associate With Us
            </span>
            <ul className="flex flex-col gap-3">
              <li>
                <Link
                  href="/contact"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Partner With Us (Owners &amp; Developers)
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Institutional &amp; Corporate Mandates
                </Link>
              </li>
              <li>
                <Link
                  href="/services/real-estate-investments-monetization"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Asset Monetization Inquiries
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Relevant Links */}
          <div className="flex flex-col gap-3.5">
            <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
              Relevant Links
            </span>
            <ul className="flex flex-col gap-3">
              <li>
                <Link
                  href="/"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about-us"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  href="/properties"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Properties
                </Link>
              </li>
              <li>
                <Link
                  href="/services/property-agent-for-japanese"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Japanese Desk
                </Link>
              </li>
              <li>
                <Link
                  href="/services/property-agent-for-koreans"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Korean Desk
                </Link>
              </li>
              <li>
                <Link
                  href="/blogs"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Blogs
                </Link>
              </li>
              <li>
                <Link
                  href="/#contact"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                >
                  Book a Video Call
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Other Verticals & Socials */}
          <div className="flex flex-col gap-3.5">
            <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
              Other Verticals
            </span>
            <ul className="flex flex-col gap-3">
              <li>
                <a
                  href="https://www.flexespaces.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change leading-relaxed"
                >
                  Managed Coworking &amp; Coliving — Flexespaces.com
                </a>
              </li>
              <li>
                <a
                  href="https://www.flexesquare.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change leading-relaxed"
                >
                  Portfolio Management — Flexesquare.com
                </a>
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              <a
                href={SITE_INFO.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-body-sm font-semibold text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
              >
                LinkedIn
              </a>
              <a
                href={SITE_INFO.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-body-sm font-semibold text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
              >
                Facebook
              </a>
              <a
                href={SITE_INFO.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-body-sm font-semibold text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
              >
                Instagram
              </a>
              <a
                href={SITE_INFO.socials.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-body-sm font-semibold text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
              >
                X
              </a>
            </div>
          </div>

          {/* Column 4: Office Addresses & Contact */}
          <div className="flex flex-col gap-3.5">
            <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
              Office Addresses &amp; Contact
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
              <strong className="font-semibold text-light-on-surface">
                Corporate Office:
              </strong>{" "}
              {SITE_INFO.corporateOfficeFull}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
              <strong className="font-semibold text-light-on-surface">
                Registered Office:
              </strong>{" "}
              {SITE_INFO.registeredOfficeFull}
            </p>
            <a
              href={SITE_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-body-sm font-semibold text-light-primary hover:underline tabular-nums w-fit pt-1"
            >
              WhatsApp: {SITE_INFO.phoneDisplay}
            </a>
          </div>
        </div>

        {/* Bottom Hairline & Legal Bar */}
        <div className="border-t border-light-outline-variant mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            © 2026 Flexettle ({SITE_INFO.legalEntity}). All rights reserved.
          </span>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy-policy"
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-and-conditions"
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
