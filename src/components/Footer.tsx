import Link from "next/link";
import { SITE_INFO } from "@/data/flexettle";
import type { NavigationSettings, SiteGlobalSettings } from "@/lib/cmsTypes";
import { PartnerInquiryTrigger } from "@/components/PartnerInquiryModal";

export function Footer({
  siteGlobal,
  navigation,
}: {
  siteGlobal?: SiteGlobalSettings;
  navigation?: NavigationSettings;
}) {
  const columns = navigation?.footerColumns || [];
  const col1 = columns[0];
  const col2 = columns[1];
  const col3 = columns[2];

  const socials = siteGlobal?.socials || SITE_INFO.socials;
  const corporateOffice =
    siteGlobal?.corporateOffice || SITE_INFO.corporateOfficeFull;
  const registeredOffice =
    siteGlobal?.registeredOffice || SITE_INFO.registeredOfficeFull;
  const whatsappHref = siteGlobal?.whatsappHref || SITE_INFO.whatsappHref;
  const phoneDisplay = siteGlobal?.phoneDisplay || SITE_INFO.phoneDisplay;
  const copyright =
    navigation?.footerCopyright ||
    `© 2026 Flexettle (${siteGlobal?.legalEntity || SITE_INFO.legalEntity}). All rights reserved.`;

  const renderFooterLink = (link: {
    id: string;
    label: string;
    href: string;
    openInNewTab?: boolean;
  }) => {
    if (link.href === "#partner-modal") {
      return (
        <li key={link.id}>
          <PartnerInquiryTrigger label={link.label} />
        </li>
      );
    }
    const isExt = link.openInNewTab || /^https?:\/\//i.test(link.href);
    if (isExt) {
      return (
        <li key={link.id}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change leading-relaxed"
          >
            <span>{link.label}</span>
            <span
              className="material-symbols-outlined text-[14px] shrink-0"
              aria-hidden="true"
            >
              open_in_new
            </span>
          </a>
        </li>
      );
    }
    return (
      <li key={link.id}>
        <Link
          href={link.href}
          className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
        >
          {link.label}
        </Link>
      </li>
    );
  };

  return (
    <footer className="bg-light-surface text-light-on-surface border-t border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin pt-16 pb-24 sm:pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 border-b border-light-outline-variant">
          {/* Column 1 */}
          <div className="flex flex-col gap-3.5">
            <h3 className="font-label text-label-md tracking-wider uppercase text-light-on-surface">
              {col1?.heading || "ASSOCIATE WITH US"}
            </h3>
            <ul className="flex flex-col gap-3">
              {col1 ? (
                col1.links.filter((l) => l.enabled).map(renderFooterLink)
              ) : (
                <>
                  <li>
                    <PartnerInquiryTrigger label="Partner With Us (Owners & Developers)" />
                  </li>
                  <li>
                    <Link
                      href="/contact"
                      className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
                    >
                      Institutional &amp; Corporate Mandates
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Column 2 */}
          <div className="flex flex-col gap-3.5">
            <h3 className="font-label text-label-md tracking-wider uppercase text-light-on-surface">
              {col2?.heading || "RELEVANT LINKS"}
            </h3>
            <ul className="flex flex-col gap-3">
              {col2 ? (
                col2.links.filter((l) => l.enabled).map(renderFooterLink)
              ) : (
                <li>
                  <Link
                    href="/"
                    className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary"
                  >
                    Home
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Column 3: Other Verticals & Socials */}
          <div className="flex flex-col gap-3.5">
            <h3 className="font-label text-label-md tracking-wider uppercase text-light-on-surface">
              {col3?.heading || "OTHER VERTICALS"}
            </h3>
            <ul className="flex flex-col gap-3">
              {col3 ? (
                col3.links.filter((l) => l.enabled).map(renderFooterLink)
              ) : (
                <>
                  {renderFooterLink({
                    id: "fallback_spaces",
                    label: "Managed Coworking & Coliving — Flexespaces",
                    href: "https://flexespace.vercel.app/",
                    openInNewTab: true,
                  })}
                  {renderFooterLink({
                    id: "fallback_wealth",
                    label: "Portfolio Management — Flexewealth",
                    href: "https://flexewealth.vercel.app/",
                    openInNewTab: true,
                  })}
                </>
              )}
            </ul>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              {socials.linkedin && (
                <a
                  href={socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
                >
                  LinkedIn
                </a>
              )}
              {socials.facebook && (
                <a
                  href={socials.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
                >
                  Facebook
                </a>
              )}
              {socials.instagram && (
                <a
                  href={socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
                >
                  Instagram
                </a>
              )}
              {socials.twitter && (
                <a
                  href={socials.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
                >
                  X
                </a>
              )}
            </div>
          </div>

          {/* Column 4: Office Addresses & Contact */}
          <div className="flex flex-col gap-3.5">
            <h3 className="font-label text-label-md tracking-wider uppercase text-light-on-surface">
              OFFICE ADDRESSES &amp; CONTACT
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
              <strong className="font-semibold text-light-on-surface">
                Corporate Office:
              </strong>{" "}
              {corporateOffice}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
              <strong className="font-semibold text-light-on-surface">
                Registered Office:
              </strong>{" "}
              {registeredOffice}
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-label-md text-light-primary hover:text-light-primary-hover hover:underline tabular-nums w-fit pt-1 transition-colors duration-state-change"
            >
              WhatsApp: {phoneDisplay}
            </a>
          </div>
        </div>

        {/* Bottom Legal Bar (padded right on sm+ so FloatingContactWidget never overlaps Terms & Conditions) */}
        <div className="pt-8 sm:pr-24 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-body text-body-sm text-light-on-surface-variant">
          <span>{copyright}</span>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy-policy"
              className="hover:text-light-primary transition-colors duration-state-change"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-and-conditions"
              className="hover:text-light-primary transition-colors duration-state-change"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
