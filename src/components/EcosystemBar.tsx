import { SITE_INFO } from "@/data/flexettle";

export function EcosystemBar() {
  return (
    <div className="bg-light-surface-container-low border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono text-label-sm uppercase tracking-wider text-light-on-surface-variant">
            FLEXETTLE ECOSYSTEM:
          </span>
          <a
            href="https://flexespace.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
          >
            <span>Coworking &amp; Coliving Spaces (Flexespaces)</span>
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
            href="https://flexewealth.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
          >
            <span>Portfolio Management (Flexewealth)</span>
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
          className="inline-flex items-center gap-1.5 font-mono text-label-sm font-semibold uppercase tracking-wider text-light-primary hover:text-light-primary-hover tabular-nums transition-colors duration-state-change shrink-0"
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
  );
}
