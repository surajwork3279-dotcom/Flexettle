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
    return buildMetadataFromPageRecord(page, settings.site_global, settings.tracking);
  }
  return {
    title: "Corporate Real Estate Services in Gurugram | Flexettle",
  };
}

const INSTITUTIONAL_PILLARS = [
  {
    title: "Commercial Leasing",
    desc: "Securing Grade-A spaces that support enterprise expansion.",
  },
  {
    title: "Corporate Housing",
    desc: "Curating safe, high-end residences for executives and expats.",
  },
  {
    title: "Strategic Investments",
    desc: "Navigating high-value commercial and pre-leased acquisitions.",
  },
  {
    title: "Portfolio Management",
    desc: "Maximizing long-term returns on diversified property holdings.",
  },
  {
    title: "Property Monetization",
    desc: "Unlocking hidden yield from vacant or underutilized real estate.",
  },
  {
    title: "Global Mobility & Relocations",
    desc: "Simplifying Delhi NCR transitions for Japanese & Korean MNCs.",
  },
  {
    title: "Turnkey Asset Transformation",
    desc: "Transform → Manage → Market end-to-end execution for flex spaces.",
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
      {/* Header Band */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-3xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Institutional Advisory · 13 Specialized Services
            </span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Services Offered by Flexettle
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              At Flexettle, we collaborate with Owners, Corporates, Developers,
              Flex Space Operators, and Realtors across Gurugram, Delhi, and the
              NCR region—managing the entire lifecycle of Wealth Creation and
              Spatial Optimization with data-driven precision.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-gutter-sm">
            {INSTITUTIONAL_PILLARS.map((item) => (
              <div
                key={item.title}
                className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-1.5"
              >
                <span className="font-title text-title-md text-light-on-surface">
                  {item.title}
                </span>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Flagship International Desks Spotlight */}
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
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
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
                  Korean Business Centre hubs, fire/NOC compliance audits,
                  FRRO support, and executive residences near KoreaTown @ Foyer,
                  M3M Heights, and Central Park.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary">
                <span>Read Full Korean Desk Advisory &amp; FAQs</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Complete Directory of All 13 Services */}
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

      <VideoCallBooking id="contact" />
    </main>
  );
}
