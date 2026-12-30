import type { Metadata } from "next";
import Link from "next/link";
import { ALL_13_SERVICES } from "@/data/flexettle";
import { VideoCallBooking } from "@/components/VideoCallBooking";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";
import { getAllSettings, getPageBySlug } from "@/lib/db/repositories";
import { buildMetadataFromPageRecord } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    getPageBySlug("/services"),
    getAllSettings(),
  ]);
  if (page) {
    return buildMetadataFromPageRecord(
      page,
      settings.site_global,
      settings.tracking
    );
  }
  return {
    title: "Commercial Leasing & Asset Management in Delhi NCR | Flexettle",
    description:
      "Flexettle offers institutional-grade commercial leasing, corporate housing, portfolio management, and turnkey flex space solutions across Gurgaon, Delhi & NCR.",
  };
}

const ECOSYSTEM_STAKEHOLDERS = [
  {
    icon: "real_estate_agent",
    title: "Property Owners",
    desc: "Turn idle or underperforming assets into predictable, high-yield revenue streams.",
  },
  {
    icon: "corporate_fare",
    title: "Corporates & Global Teams",
    desc: "Source compliant offices, executive residences, and relocation-ready spaces fast.",
  },
  {
    icon: "domain",
    title: "Developers & Flex Space Operators",
    desc: "De-risk launches, reposition inventory, and scale occupancy through joint ventures.",
  },
  {
    icon: "handshake",
    title: "Realtors & Channel Partners",
    desc: "Tap into institutional mandates, verified inventory, and structured co-broking workflows.",
  },
];

const INSTITUTIONAL_PILLARS = [
  {
    title: "Commercial Leasing",
    desc: "We source, negotiate, and structure Grade-A offices, retail spaces, and corporate campuses to deliver scalable footprints aligned with your headcount and lease economics.",
  },
  {
    title: "Corporate Housing",
    desc: "We curate vetted, high-security residences and serviced apartments for leadership to ensure frictionless stays backed by predictable corporate billing.",
  },
  {
    title: "Strategic Investments",
    desc: "We underwrite, screen, and execute high-value asset acquisitions across high-growth micro-markets to achieve disciplined entry pricing and stronger risk-adjusted IRRs.",
  },
  {
    title: "Portfolio Management",
    desc: "We actively monitor occupancy, lease renewals, capex, and yield across multi-asset holdings to drive higher net operating income and minimize vacancy gaps.",
  },
  {
    title: "Property Monetization",
    desc: "We reposition underutilized land, commercial floors, and standalone buildings into active revenue formats to unlock hidden cash flow without heavy balance-sheet strain.",
  },
  {
    title: "Global Mobility & Relocations",
    desc: "We coordinate end-to-end settling-in, residential, and workspace transitions for multinational teams to enable faster operational ramp-up and higher talent retention.",
  },
  {
    title: "Turnkey Asset Transformation",
    desc: "We execute a complete Transform → Manage → Market blueprint for flex spaces to deliver launch-ready coworking or managed office assets with built-in demand.",
  },
];

export default async function ServicesPage() {
  const [page, settings] = await Promise.all([
    getPageBySlug("/services"),
    getAllSettings(),
  ]);

  return (
    <main id="top" className="flex-1">
      <JsonLdScripts schemas={page?.schemas} />
      {/* 1. Header Band + Stakeholders + Institutional-Grade Capabilities + How We Partner */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-3xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Institutional Advisory · 13 Specialized Services
            </span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Services Offered by Flexettle
            </h1>
            <p className="font-title text-title-lg text-light-on-surface text-pretty">
              End-to-End Real Estate &amp; Asset Lifecycle Services Across
              Gurgaon, Delhi &amp; NCR
            </p>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Flexettle Services deliver data-driven, end-to-end real estate
              solutions across Gurugram, Delhi, and NCR, built for owners,
              corporates, developers, flex space operators, and realtors. From
              spatial optimization to long-term wealth creation, every
              engagement is structured to protect downside risk and maximize
              yields.
            </p>
          </div>

          {/* Built for Every Stakeholder in the Ecosystem */}
          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Built for Every Stakeholder in the Ecosystem
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              {ECOSYSTEM_STAKEHOLDERS.map((stakeholder) => (
                <div
                  key={stakeholder.title}
                  className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      {stakeholder.icon}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {stakeholder.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {stakeholder.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Institutional-Grade Capabilities */}
          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Institutional-Grade Capabilities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              {INSTITUTIONAL_PILLARS.map((item) => (
                <div
                  key={item.title}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-1.5"
                >
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* How We Partner: Risk-Sharing & Joint Ventures */}
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Aligned Incentives
            </span>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              How We Partner: Risk-Sharing &amp; Joint Ventures
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-4xl text-pretty">
              Traditional brokerage stops at a signed agreement. Flexettle stays
              accountable across the full asset lifecycle—combining hyper-local
              micro-market intelligence across Cyber City, Golf Course Road,
              South Delhi, and Noida with flexible risk-sharing models and
              strategic joint ventures. Where incentives are aligned, capital
              works harder.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Flagship International Desks Spotlight */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Featured Expat Desks
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Dedicated Japanese &amp; Korean Advisory Practice
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            <Link
              href="/services/property-agent-for-japanese"
              className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change"
            >
              <div className="flex flex-col gap-gutter-sm">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md w-fit">
                  Japan Desk · 日系企業・駐在員向け
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  Property Agent for Japanese
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Japanese Business Centre workspaces, compliant corporate
                  offices, and luxury expat residences with deep bathtubs,
                  bidets, and school shuttle connectivity.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary">
                <span>Read Full Japanese Desk Advisory &amp; FAQs</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </span>
            </Link>

            <Link
              href="/services/property-agent-for-koreans"
              className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change"
            >
              <div className="flex flex-col gap-gutter-sm">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md w-fit">
                  Korea Desk · 한국 기업·주재원 전담
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  Property Agent for Koreans
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Korean Business Centre hubs, fire/NOC compliance audits, FRRO
                  support, and executive residences near KoreaTown @ Foyer, M3M
                  Heights, and Central Park.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary">
                <span>Read Full Korean Desk Advisory &amp; FAQs</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Complete Directory of All 13 Services */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Full Lifecycle Coverage
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              All 13 Advisory &amp; Real Estate Practice Areas
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {ALL_13_SERVICES.map((service) => (
              <article
                key={service.slug}
                className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-gutter-md">
                  <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center">
                    <span
                      className="material-symbols-outlined text-[22px]"
                      aria-hidden="true"
                    >
                      {service.icon}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      <Link
                        href={`/services/${service.slug}`}
                        className="hover:text-light-primary transition-colors duration-state-change"
                      >
                        {service.shortTitle}
                      </Link>
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {service.summary}
                    </p>
                  </div>
                  <ul className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
                    {service.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-2 font-body text-body-sm text-light-on-surface"
                      >
                        <span
                          className="material-symbols-outlined text-[16px] text-light-primary mt-0.5 shrink-0"
                          aria-hidden="true"
                        >
                          check_circle
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/services/${service.slug}`}
                  className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-light-primary-hover pt-2"
                >
                  <span>Explore Service</span>
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PageSectionsRenderer
        sections={page?.content.sections || []}
        globalTestimonials={settings.global_testimonials}
        globalFaqs={settings.global_faqs}
        whatsappHref={settings.site_global.whatsappHref}
        phoneDisplay={settings.site_global.phoneDisplay}
      />

      {/* 4. 15-Minute Advisory Video Call */}
      <VideoCallBooking id="contact" className="bg-light-surface-container-low" />
    </main>
  );
}
