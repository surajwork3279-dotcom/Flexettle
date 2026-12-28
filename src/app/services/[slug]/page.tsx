import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ALL_13_SERVICES,
  JAPANESE_DESK_CONTENT,
  KOREAN_DESK_CONTENT,
  SITE_INFO,
  getServiceBySlug,
} from "@/data/flexettle";
import { VideoCallBooking } from "@/components/VideoCallBooking";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";
import { getAllSettings, getPageBySlug } from "@/lib/db/repositories";
import {
  buildMetadataFromPageRecord,
  buildPageMetadata,
} from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ slug }, settings] = await Promise.all([params, getAllSettings()]);
  const [service, page] = await Promise.all([
    Promise.resolve(getServiceBySlug(slug)),
    getPageBySlug(`/services/${slug}`),
  ]);
  if (!service) {
    return { title: "Service Not Found | Flexettle", robots: { index: false, follow: false } };
  }
  if (page) {
    return buildMetadataFromPageRecord(page, settings.site_global, settings.tracking);
  }
  return buildPageMetadata(
    {
      slugPath: `/services/${slug}`,
      fallbackTitle: `${service.title} | Flexettle Gurugram`,
      fallbackDescription: service.summary,
    },
    settings.site_global,
    settings.tracking
  );
}

function ExpatDeskPage({ desk }: { desk: "japanese" | "korean" }) {
  const isJapanese = desk === "japanese";
  const content = isJapanese ? JAPANESE_DESK_CONTENT : KOREAN_DESK_CONTENT;
  const heroImage = isJapanese
    ? {
        src: "/images/japan-desk-apartment.webp",
        alt: "Minimalist executive serviced apartment tailored for Japanese expatriates in Gurugram",
      }
    : {
        src: "/images/korea-desk-workspace.webp",
        alt: "Executive corporate workspace tailored for Korean multinational teams in Gurugram",
      };
  const nativeGreeting = isJapanese
    ? JAPANESE_DESK_CONTENT.greetingJp
    : KOREAN_DESK_CONTENT.greetingKr;
  const nativeTagline = isJapanese
    ? JAPANESE_DESK_CONTENT.taglineJp
    : KOREAN_DESK_CONTENT.taglineKr;

  return (
    <main id="top" className="flex-1">
      {/* Hero */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:text-light-primary-hover w-fit"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to All Services</span>
            </Link>

            <span
              role="status"
              className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container w-fit"
            >
              <span className="font-label text-label-md">{content.badge}</span>
            </span>

            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {content.headline}
            </h1>

            <p className="font-body text-body-md text-light-primary font-medium">
              {nativeTagline}
            </p>

            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {content.introEn}
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-2">
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  videocam
                </span>
                <span>Book Desk Consultation</span>
              </a>
              <a
                href={SITE_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg tabular-nums transition-colors duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  call
                </span>
                <span>WhatsApp {SITE_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface">
              <img
                src={heroImage.src}
                alt={heroImage.alt}
                width={800}
                height={540}
                fetchPriority="high"
                decoding="async"
                className="w-full h-80 object-cover"
              />
              <div className="p-gutter-md border-t border-light-outline-variant flex items-center justify-between">
                <span className="font-title text-title-md text-light-on-surface">
                  {content.title}
                </span>
                <span className="font-label text-label-sm text-light-primary uppercase">
                  Gurugram · Delhi NCR
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bilingual Native Greeting & Why Choose */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-xl">
          <div className="bg-light-surface border border-light-outline-variant rounded-lg p-6 lg:p-8 flex flex-col gap-gutter-md">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              {isJapanese
                ? "日系企業・駐在員の皆様へ"
                : "한국 기업 및 주재원 여러분께"}
            </span>
            <div className="flex flex-col gap-gutter-md">
              {nativeGreeting.map((para, i) => (
                <p
                  key={i}
                  className="font-body text-body-md text-light-on-surface-variant leading-relaxed"
                >
                  {para}
                </p>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {content.whyChoose.map((item) => (
              <div
                key={item.title}
                className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2"
              >
                <span className="material-symbols-outlined text-[22px] text-light-primary" aria-hidden="true">
                  verified
                </span>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  {item.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Commercial & Residential Solutions */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl">
          <div className="flex flex-col gap-gutter-md">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Commercial &amp; Corporate Spaces
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Business Centre, Offices &amp; Workspace Solutions
            </h2>
            <div className="flex flex-col gap-gutter-md">
              {content.commercialServices.map((svc) => (
                <div
                  key={svc.title}
                  className="border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2"
                >
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {svc.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {svc.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-gutter-sm flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
                Office Space Solutions @ Gurugram
              </span>
              <div className="flex flex-wrap gap-2">
                {content.officeHubs.map((hub) => (
                  <Link
                    key={hub.slug}
                    href={`/properties/${hub.slug}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary font-label text-label-md text-light-on-surface transition-colors duration-state-change"
                  >
                    <span>{hub.name}</span>
                    <span className="material-symbols-outlined text-[14px] text-light-primary" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Executive Living &amp; Hospitality
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Premium Residences, Serviced Apartments &amp; Long-Stay
            </h2>
            <div className="flex flex-col gap-gutter-md">
              {content.housingServices.map((svc) => (
                <div
                  key={svc.title}
                  className="border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2"
                >
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {svc.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {svc.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-gutter-sm flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
                Living Space Solutions @ Gurugram
              </span>
              <div className="flex flex-wrap gap-2">
                {content.livingHubs.map((hub) => (
                  <Link
                    key={hub.slug}
                    href={`/properties/${hub.slug}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary font-label text-label-md text-light-on-surface transition-colors duration-state-change"
                  >
                    <span>{hub.name}</span>
                    <span className="material-symbols-outlined text-[14px] text-light-primary" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bilingual Scope & Mission */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Full Advisory Scope
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Our Commitment &amp; Specialization
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {content.mission}
            </p>
          </div>
          <div className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-lg p-6">
            <ul className="flex flex-col gap-3">
              {content.bilingualScope.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 pb-3 last:pb-0 border-b last:border-b-0 border-light-outline-variant"
                >
                  <span
                    className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span className="font-body text-body-md text-light-on-surface">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1 max-w-2xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Frequently Asked Questions
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {content.title} — Advisory FAQs
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {content.faqs.map((faq) => (
              <div
                key={faq.question}
                className="border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2.5 bg-light-surface"
              >
                <h3 className="font-title text-title-md text-light-on-surface">
                  {faq.question}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                  {faq.answer}
                </p>
                {faq.bullets && (
                  <ul className="flex flex-col gap-1.5 pt-1">
                    {faq.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2 font-body text-body-sm text-light-on-surface"
                      >
                        <span
                          className="material-symbols-outlined text-[16px] text-light-primary mt-0.5 shrink-0"
                          aria-hidden="true"
                        >
                          check_circle
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <VideoCallBooking id="contact" />
    </main>
  );
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, settings] = await Promise.all([params, getAllSettings()]);
  const page = await getPageBySlug(`/services/${slug}`);

  if (slug === "property-agent-for-japanese") {
    return (
      <>
        <JsonLdScripts schemas={page?.schemas} />
        <ExpatDeskPage desk="japanese" />
        <PageSectionsRenderer
          sections={page?.content.sections || []}
          globalTestimonials={settings.global_testimonials}
          globalFaqs={settings.global_faqs}
          whatsappHref={settings.site_global.whatsappHref}
          phoneDisplay={settings.site_global.phoneDisplay}
        />
      </>
    );
  }
  if (slug === "property-agent-for-koreans") {
    return (
      <>
        <JsonLdScripts schemas={page?.schemas} />
        <ExpatDeskPage desk="korean" />
        <PageSectionsRenderer
          sections={page?.content.sections || []}
          globalTestimonials={settings.global_testimonials}
          globalFaqs={settings.global_faqs}
          whatsappHref={settings.site_global.whatsappHref}
          phoneDisplay={settings.site_global.phoneDisplay}
        />
      </>
    );
  }

  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const related = ALL_13_SERVICES.filter((s) => s.slug !== service.slug).slice(
    0,
    3
  );

  return (
    <main id="top" className="flex-1">
      <JsonLdScripts schemas={page?.schemas} />
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-lg">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:text-light-primary-hover w-fit"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to All Services</span>
          </Link>

          <div className="flex flex-col gap-gutter-sm max-w-3xl">
            <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {service.icon}
              </span>
            </div>
            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {service.title}
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              {service.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                videocam
              </span>
              <span>Schedule Advisory Call</span>
            </a>
            <Link
              href="/properties"
              className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change"
            >
              <span>Browse Verified Properties</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
          <div className="lg:col-span-6 bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Key Capabilities &amp; Deliverables
            </h2>
            <ul className="flex flex-col gap-3">
              {service.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span className="font-body text-body-md text-light-on-surface">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 bg-light-surface border border-light-outline-variant rounded-lg p-6 flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Advisory Framework &amp; Coverage
            </h2>
            <ul className="flex flex-col gap-3">
              {service.headings.map((h) => (
                <li
                  key={h}
                  className="flex items-start gap-2.5 pb-3 last:pb-0 border-b last:border-b-0 border-light-outline-variant"
                >
                  <span
                    className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    verified
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {h}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Related Advisory Services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/services/${r.slug}`}
                className="border border-light-outline-variant hover:border-light-primary rounded-lg p-gutter-md flex items-center justify-between gap-4 transition-colors duration-state-change"
              >
                <span className="font-title text-title-md text-light-on-surface">
                  {r.shortTitle}
                </span>
                <span className="material-symbols-outlined text-[18px] text-light-primary shrink-0" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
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
