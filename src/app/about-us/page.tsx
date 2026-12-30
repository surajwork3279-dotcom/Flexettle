import type { Metadata } from "next";
import Link from "next/link";
import { ABOUT_CONTENT, SITE_INFO } from "@/data/flexettle";
import { VideoCallBooking } from "@/components/VideoCallBooking";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";
import { getAllSettings, getPageBySlug } from "@/lib/db/repositories";
import { buildMetadataFromPageRecord } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    getPageBySlug("/about-us"),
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
    title: "Corporate Property Consultant Gurgaon | Commercial & Housing",
    description:
      "Looking for Corporate Property Experts in Gurgaon? Flexettle simplifies commercial office leasing, buy/sell investments, and corporate housing in Delhi NCR.",
  };
}

export default async function AboutUsPage() {
  const [page, settings] = await Promise.all([
    getPageBySlug("/about-us"),
    getAllSettings(),
  ]);

  return (
    <main id="top" className="flex-1">
      <JsonLdScripts schemas={page?.schemas} />
      {/* 1. Who We Are */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <span
                role="status"
                className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container w-fit"
              >
                <span className="font-label text-label-md">
                  Est. 2022 · Settle + Scale with Flexibility
                </span>
              </span>
              <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                Who We Are
              </h1>
              <p className="font-label text-label-lg text-light-primary">
                Operated by {SITE_INFO.legalEntity}
              </p>
              <p className="font-title text-title-lg text-light-on-surface text-pretty">
                {ABOUT_CONTENT.whoWeAreSubheading}
              </p>
              <div className="flex flex-col gap-4 font-body text-body-md text-light-on-surface-variant text-pretty">
                <p>
                  Founded in 2022, FLEXETTLE: Your Hospitality + Real Estate
                  Partner is built on a name that fuses &ldquo;Flexibility&rdquo;
                  and &ldquo;Settle-in,&rdquo; perfectly expressing our guiding
                  spirit: &lsquo;Settle + Scale with Flexibility&rsquo;. As a
                  premier{" "}
                  <strong className="font-semibold text-light-on-surface">
                    Corporate Real Estate Consultant Gurgaon
                  </strong>
                  , we bridge the gap between your business ambitions and
                  physical workspaces through tailor-made property strategies.
                </p>
                <p>
                  Our team of dedicated{" "}
                  <strong className="font-semibold text-light-on-surface">
                    Corporate Property Experts Gurgaon
                  </strong>{" "}
                  and the wider Delhi NCR region provides data-driven advice for
                  every commercial lease, executive relocation, and investment
                  portfolio. Unlike a traditional{" "}
                  <strong className="font-semibold text-light-on-surface">
                    Real Estate Agent in Gurgaon
                  </strong>
                  , our full-lifecycle capabilities allow us to acquire real
                  estate, transform the infrastructure, manage daily operations,
                  and market the asset—converting traditional properties into
                  high-yield, flexible managed solutions.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="rounded-lg border border-light-outline-variant bg-light-surface overflow-hidden">
                <div className="aspect-[8/7] w-full bg-light-surface-container-low overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/about-profile.webp"
                    alt="Flexettle Founder & Principal Advisor — Corporate Real Estate Advisory in Gurugram"
                    width={800}
                    height={704}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <figcaption className="p-5 bg-light-surface border-t border-light-outline-variant flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                      Founder &amp; Principal Advisor
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Flexettle · Gurugram &amp; Delhi NCR
                    </span>
                  </div>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:text-light-primary-hover shrink-0"
                  >
                    <span>Book Call</span>
                    <span
                      className="material-symbols-outlined text-[16px]"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </a>
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <p className="font-title text-title-md text-light-on-surface">
              {ABOUT_CONTENT.whoWeArePillarsIntro}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              {ABOUT_CONTENT.whoWeArePillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-1.5"
                >
                  <span className="font-title text-title-md text-light-primary">
                    {pillar.title}
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Advisory Scope — What We Do */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-3xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Advisory Scope
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              What We Do
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Whether you are a scaling startup, an established enterprise, or
              an institutional investor, we act as your strategic{" "}
              <strong className="font-semibold text-light-on-surface">
                Real Estate Consultant in Gurgaon
              </strong>
              . We simplify the complexities of commercial property acquisition,
              leasing, and portfolio management so you never have to navigate
              the market alone.
            </p>
            <p className="font-title text-title-md text-light-on-surface pt-1">
              {ABOUT_CONTENT.whatWeDoSubIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {ABOUT_CONTENT.whatWeDoItems.map((item) => (
              <div
                key={item.title}
                className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2.5"
              >
                <span
                  className="material-symbols-outlined text-[24px] text-light-primary"
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  {item.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <p className="font-body text-body-md text-light-on-surface max-w-3xl">
              Guided by our core values of continuous innovation and unwavering
              commitment, our{" "}
              <strong className="font-semibold text-light-on-surface">
                Corporate Property Experts Gurgaon
              </strong>{" "}
              redefine real estate advisory by delivering enterprise leasing,
              corporate housing, asset investments, and monetization to everyone
              from freelancers to Fortune 500 MNCs.
            </p>
            <Link
              href="/blogs"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-light-primary-hover shrink-0"
            >
              <span>Read Market Insights</span>
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. The Flexettle Standard — Why Choose Us */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-3xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              The Flexettle Standard
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Why Choose Us
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              The Gurgaon commercial market moves fast, and businesses need a
              strategic{" "}
              <strong className="font-semibold text-light-on-surface">
                Corporate Real Estate Consultant Gurgaon
              </strong>{" "}
              who looks far beyond immediate transactions. Flexettle stands out
              among{" "}
              <strong className="font-semibold text-light-on-surface">
                Property Experts in Gurgaon
              </strong>{" "}
              because of our transparent, client-centric approach:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {ABOUT_CONTENT.whyChooseItems.map((item) => (
              <div
                key={item.title}
                className="border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm"
              >
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center">
                  <span
                    className="material-symbols-outlined text-[22px]"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                </div>
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  {item.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg">
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Working alongside a dedicated{" "}
              <strong className="font-semibold text-light-on-surface">
                Property Consultant in Gurgaon
              </strong>{" "}
              means gaining a partner who unites owners, corporates, developers,
              and realtors to streamline premium Delhi-NCR transactions through
              trust and performance. As your{" "}
              <strong className="font-semibold text-light-on-surface">
                Corporate Property Consultant Gurgaon
              </strong>
              , we handle every property complexity so you can focus entirely on
              scaling your business operations.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Direct Advisory Touchpoints — How We Can Help You */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-3xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Direct Advisory Touchpoints
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              How We Can Help You
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {ABOUT_CONTENT.howWeCanHelpIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {ABOUT_CONTENT.howWeCanHelp.map((item) => (
              <div
                key={item.title}
                className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2"
              >
                <h3 className="font-title text-title-md text-light-on-surface">
                  {item.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Offices & Direct Contact */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg pt-gutter-md">
            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2">
              <span className="font-label text-label-md text-light-primary uppercase">
                Corporate Office
              </span>
              <p className="font-body text-body-sm text-light-on-surface">
                {SITE_INFO.corporateOfficeFull}
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Flexettle, ${SITE_INFO.corporateOfficeFull}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto pt-2 inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
              >
                <span>Open in Google Maps</span>
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  open_in_new
                </span>
              </a>
            </div>

            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2">
              <span className="font-label text-label-md text-light-primary uppercase">
                Registered Office
              </span>
              <span className="font-title text-body-sm font-semibold text-light-on-surface">
                {SITE_INFO.legalEntity}
              </span>
              <p className="font-body text-body-sm text-light-on-surface">
                {SITE_INFO.registeredOfficeFull}
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE_INFO.registeredOfficeFull)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto pt-2 inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
              >
                <span>Open in Google Maps</span>
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  open_in_new
                </span>
              </a>
            </div>

            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-3">
              <span className="font-label text-label-md text-light-primary uppercase">
                Direct Advisory &amp; Socials
              </span>
              <a
                href={SITE_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-label text-label-lg text-light-on-surface hover:text-light-primary tabular-nums"
              >
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary"
                  aria-hidden="true"
                >
                  call
                </span>
                <span>WhatsApp: {SITE_INFO.phoneDisplay}</span>
              </a>
              <div className="flex flex-wrap items-center gap-3 pt-1 font-label text-label-md text-light-primary">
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
                  Twitter / X
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Dedicated Japanese & Korean Advisory Practice (reused from /services) */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-lg">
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

      <PageSectionsRenderer
        sections={page?.content.sections || []}
        globalTestimonials={settings.global_testimonials}
        globalFaqs={settings.global_faqs}
        whatsappHref={settings.site_global.whatsappHref}
        phoneDisplay={settings.site_global.phoneDisplay}
      />

      {/* 6. 15-Minute Advisory Video Call */}
      <VideoCallBooking id="contact" className="bg-light-surface-container-low" />
    </main>
  );
}
