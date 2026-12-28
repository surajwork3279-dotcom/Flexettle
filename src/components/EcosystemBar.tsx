import { Fragment } from "react";
import { SITE_INFO } from "@/data/flexettle";
import type { NavigationSettings, SiteGlobalSettings } from "@/lib/cmsTypes";

export function EcosystemBar({
  siteGlobal,
  navigation,
}: {
  siteGlobal?: SiteGlobalSettings;
  navigation?: NavigationSettings;
}) {
  const label = navigation?.ecosystemLabel || "FLEXETTLE ECOSYSTEM:";
  const links = (navigation?.ecosystemLinks || [
    {
      id: "eco_flexespaces",
      label: "Coworking & Coliving Spaces (Flexespaces)",
      href: "https://flexespace.vercel.app/",
      enabled: true,
      openInNewTab: true,
    },
    {
      id: "eco_flexewealth",
      label: "Portfolio Management (Flexewealth)",
      href: "https://flexewealth.vercel.app/",
      enabled: true,
      openInNewTab: true,
    },
  ]).filter((l) => l.enabled);

  const whatsappHref = siteGlobal?.whatsappHref || SITE_INFO.whatsappHref;
  const phoneDisplay = siteGlobal?.phoneDisplay || SITE_INFO.phoneDisplay;

  return (
    <div className="bg-light-surface-container-low border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-surface-variant">
            {label}
          </span>
          {links.map((item, idx) => (
            <Fragment key={item.id}>
              {idx > 0 && (
                <span
                  className="hidden sm:inline text-light-outline-variant select-none"
                  aria-hidden="true"
                >
                  |
                </span>
              )}
              <a
                href={item.href}
                target={item.openInNewTab !== false ? "_blank" : undefined}
                rel={
                  item.openInNewTab !== false
                    ? "noopener noreferrer"
                    : undefined
                }
                className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
              >
                <span>{item.label}</span>
                {item.openInNewTab !== false && (
                  <span
                    className="material-symbols-outlined text-[13px]"
                    aria-hidden="true"
                  >
                    open_in_new
                  </span>
                )}
              </a>
            </Fragment>
          ))}
        </div>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-label-sm font-semibold uppercase tracking-wider text-light-primary hover:text-light-primary-hover tabular-nums transition-colors duration-state-change shrink-0"
        >
          <span
            className="material-symbols-outlined text-[14px]"
            aria-hidden="true"
          >
            chat
          </span>
          <span>WHATSAPP: {phoneDisplay}</span>
        </a>
      </div>
    </div>
  );
}
