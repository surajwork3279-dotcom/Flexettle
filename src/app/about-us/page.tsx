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
    return buildMetadataFromPageRecord(page, settings.site_global, settings.tracking);
  }
  return {
    title: "About Us — Corporate Real Estate Consultant in Gurugram | Flexettle",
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
      {/* Executive Intro */}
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
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                {ABOUT_CONTENT.whoWeAre}
              </p>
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
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </a>
                </figcaption>
              </figure>
            </div>
          </div>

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
      </section>

      {/* What We Do */}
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
              {ABOUT_CONTENT.whatWeDoIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {ABOUT_CONTENT.whatWeDoItems.map((item) => (
              <div
                key={item.title}
                className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2.5"
              >
                <span className="material-symbols-outlined text-[24px] text-light-primary" aria-hidden="true">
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
              {ABOUT_CONTENT.whatWeDoValues}
            </p>
            <Link
              href="/blogs"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-light-primary-hover shrink-0"
            >
              <span>Read Market Insights</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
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
              {ABOUT_CONTENT.whyChooseIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {ABOUT_CONTENT.whyChooseItems.map((item) => (
              <div
                key={item.title}
                className="border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm"
              >
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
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
        </div>
      </section>

      {/* How We Can Help & Offices */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Direct Advisory Touchpoints
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              How We Can Help You
            </h2>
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
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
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
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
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
                <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                  call
                </span>
                <span>WhatsApp: {SITE_INFO.phoneDisplay}</span>
              </a>
              <div className="flex flex-wrap items-center gap-3 pt-1 font-label text-label-md text-light-primary">
                <a href={SITE_INFO.socials.linkedin} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  LinkedIn
                </a>
                <a href={SITE_INFO.socials.facebook} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  Facebook
                </a>
                <a href={SITE_INFO.socials.instagram} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  Instagram
                </a>
                <a href={SITE_INFO.socials.twitter} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  Twitter / X
                </a>
              </div>
            </div>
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
