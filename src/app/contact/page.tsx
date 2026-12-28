import type { Metadata } from "next";
import { ABOUT_CONTENT, SITE_INFO } from "@/data/flexettle";
import { VideoCallBooking } from "@/components/VideoCallBooking";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";
import { getAllSettings, getPageBySlug } from "@/lib/db/repositories";
import { buildMetadataFromPageRecord } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    getPageBySlug("/contact"),
    getAllSettings(),
  ]);
  if (page) {
    return buildMetadataFromPageRecord(page, settings.site_global, settings.tracking);
  }
  return {
    title: "Contact Us — Real Estate Consultant in Gurugram | Flexettle",
  };
}

export default async function ContactPage() {
  const [page, settings] = await Promise.all([
    getPageBySlug("/contact"),
    getAllSettings(),
  ]);

  return (
    <main id="top" className="flex-1">
      <JsonLdScripts schemas={page?.schemas} />
      {/* Header Band */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
            {SITE_INFO.legalEntity} · Gurugram, Delhi NCR
          </span>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
            Contact Our Corporate Real Estate Desk
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-3xl text-pretty">
            Whether you are securing Grade-A workspaces, relocating Japanese or
            Korean executives, or monetizing commercial real estate in Gurugram,
            our advisory team responds within 24 business hours.
          </p>
        </div>
      </section>

      {/* Live Video Call Booking Section */}
      <VideoCallBooking id="contact" />

      {/* Offices & Direct Channels */}
      <section className="bg-light-surface-container-low border-t border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
            <div className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2">
              <span className="font-label text-label-md text-light-primary uppercase">
                Corporate Office
              </span>
              <span className="font-title text-body-sm font-semibold text-light-on-surface">
                {SITE_INFO.brandName} · {SITE_INFO.legalEntity}
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant">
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
              <p className="font-body text-body-sm text-light-on-surface-variant">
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
              <a
                href={`mailto:${SITE_INFO.email}`}
                className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant hover:text-light-primary"
              >
                <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                  mail
                </span>
                <span>{SITE_INFO.email}</span>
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
                  X
                </a>
              </div>
            </div>
          </div>

          {/* How We Can Help */}
          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              How We Can Help You
            </h2>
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
    </main>
  );
}
