import type { Metadata } from "next";
import Link from "next/link";
import {
  ExpatDesksSection,
  FeaturedPropertiesSection,
  ServicesDirectorySection,
} from "@/components/HomeInteractiveSections";
import { PartnerInquiryTrigger } from "@/components/PartnerInquiryModal";
import { VideoCallBooking } from "@/components/VideoCallBooking";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";
import { TestimonialsCarousel } from "@/components/sections/InteractiveSections";
import {
  getLiveBlogs,
  getLiveCorridors,
  getLiveProperties,
} from "@/lib/cmsStore";
import { getAllSettings, getPageBySlug } from "@/lib/db/repositories";
import { formatDisplayDate } from "@/lib/cmsTypes";
import { buildMetadataFromPageRecord } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

const DEFAULT_HOME_H1 =
  "Trusted Corporate Real Estate Advisory, Commercial Leasing & Housing Services in Gurgaon";
const DEFAULT_HOME_EYEBROW =
  "Trusted Corporate Real Estate Advisory, Office Leasing & Housing services";
const DEFAULT_HOME_INTRO_TEXT =
  "Welcome to Flexettle.com, your premier partner for corporate real estate advisory Gurgaon. Navigating the fast-paced commercial and residential property market in the Millennium City requires precision, local insight, and unwavering integrity. Whether you are a multinational enterprise setting up a new regional headquarters, a fast-growing startup scaling your team, or an expatriate relocating to NCR, our commercial leasing advisory Gurgaon team delivers seamless, transparent, and data-backed property solutions tailored to your exact operational goals.";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    getPageBySlug("/"),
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
    title: "Corporate Real Estate & Commercial Leasing Advisory Gurgaon",
    description:
      "Flexettle offers trusted corporate real estate advisory Gurgaon, commercial leasing services, managed workspaces, expat housing, and turnkey office solutions.",
  };
}

export default async function HomePage() {
  const [properties, corridors, blogs, page, settings] = await Promise.all([
    getLiveProperties(),
    getLiveCorridors(),
    getLiveBlogs({ includeDrafts: false }),
    getPageBySlug("/"),
    getAllSettings(),
  ]);
  const latestBlogs = blogs.slice(0, 3);
  const testimonials = settings.global_testimonials || [];

  const heroEyebrow = page?.content.heroEyebrow || DEFAULT_HOME_EYEBROW;
  const heroH1 = page?.content.h1 || DEFAULT_HOME_H1;
  const heroIntro = page?.content.intro;
  const useRichDefaultIntro =
    !heroIntro || heroIntro.trim() === DEFAULT_HOME_INTRO_TEXT;

  const flexespacesHref =
    settings.navigation?.ecosystemLinks?.find((l) =>
      l.id.toLowerCase().includes("flexespace")
    )?.href || "https://flexespace.vercel.app/";
  const flexewealthHref =
    settings.navigation?.ecosystemLinks?.find((l) =>
      l.id.toLowerCase().includes("flexewealth")
    )?.href || "https://flexewealth.vercel.app/";

  return (
    <main id="top" className="flex-1">
      <JsonLdScripts schemas={page?.schemas} />

      {/* 1. Banner Section — Full-Bleed Split Executive Navy & Static Advisory Photo */}
      <section className="bg-[#0B1C30] border-b border-light-outline-variant overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Left Panel: Deep Executive Navy Content */}
          <div className="relative bg-[#0B1C30] text-white px-5 py-12 sm:px-8 lg:py-16 xl:py-20 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-12 xl:pr-16 flex flex-col justify-center overflow-hidden">
            {/* Subtle Architectural Geometric Accents (Top-Right & Bottom-Left) */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-0 right-0"
            >
              <div className="grid grid-cols-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/[0.04]" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-transparent" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/[0.05]" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-transparent" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/[0.06]" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-transparent" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-transparent" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-transparent" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/[0.04]" />
              </div>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute bottom-0 left-0"
            >
              <div className="grid grid-cols-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/[0.04]" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-transparent" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-transparent" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-transparent" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/[0.05]" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-transparent" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/[0.03]" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-transparent" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/[0.04]" />
              </div>
            </div>

            <div className="relative z-10 flex flex-col gap-6 max-w-xl">
              <div className="flex items-center">
                <span
                  role="status"
                  className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/15 text-[#C8DCFA]"
                >
                  <span className="font-label text-label-md">{heroEyebrow}</span>
                </span>
              </div>

              <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-white text-balance">
                {heroH1}
              </h1>

              <p className="font-body text-body-md lg:text-body-lg text-[#CBD5E1] text-pretty">
                {useRichDefaultIntro ? (
                  <>
                    Welcome to Flexettle.com, your premier partner for{" "}
                    <strong className="font-semibold text-white">
                      corporate real estate advisory Gurgaon
                    </strong>
                    . Navigating the fast-paced commercial and residential
                    property market in the Millennium City requires precision,
                    local insight, and unwavering integrity. Whether you are a
                    multinational enterprise setting up a new regional
                    headquarters, a fast-growing startup scaling your team, or
                    an expatriate relocating to NCR, our{" "}
                    <strong className="font-semibold text-white">
                      commercial leasing advisory Gurgaon
                    </strong>{" "}
                    team delivers seamless, transparent, and data-backed
                    property solutions tailored to your exact operational goals.
                  </>
                ) : (
                  heroIntro
                )}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-1">
                <a
                  href="#expat-desks"
                  className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-white px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Explore Japan &amp; Korea Desks</span>
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>

                <a
                  href="#services"
                  className="inline-flex items-center justify-center gap-2 rounded bg-transparent hover:bg-white/10 text-white border border-white/25 hover:border-white/50 px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Explore Advisory Pillars</span>
                </a>
              </div>

              {/* Key Institutional Metrics */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/15 max-w-md">
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-headline-sm sm:text-headline-md text-white tabular-nums">
                    2
                  </span>
                  <span className="font-body text-body-sm text-[#94A3B8]">
                    Dedicated Desks
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-headline-sm sm:text-headline-md text-white tabular-nums">
                    {properties.length}+
                  </span>
                  <span className="font-body text-body-sm text-[#94A3B8]">
                    Business Hubs
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-headline-sm sm:text-headline-md text-white tabular-nums">
                    13
                  </span>
                  <span className="font-body text-body-sm text-[#94A3B8]">
                    Advisory Pillars
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Full-Bleed Static Advisory Photo */}
          <div className="relative min-h-[340px] sm:min-h-[440px] lg:min-h-[580px] bg-light-surface-container-low">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-advisory-team.webp"
              alt="Flexettle corporate real estate advisory team reviewing workspace plans with international clients in Gurugram"
              width={864}
              height={899}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
          </div>
        </div>
      </section>

      {/* 2. End-to-End Corporate Real Estate Services (4 Pillars) */}
      <ServicesDirectorySection />

      {/* 3. Property Agents for Japanese & Korean Companies & Individuals */}
      <ExpatDesksSection />

      {/* 4. About Us – Meet your Corporate Real Estate Advisor */}
      <section
        id="about-advisor"
        className="bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                About Us
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                About Us – Meet your Corporate Real Estate Advisor
              </h2>

              <div className="flex flex-col gap-4 font-body text-body-md text-light-on-surface-variant text-pretty">
                <p>
                  Flexettle was founded with a clear mission: to bring unmatched
                  transparency, speed, and accountability to{" "}
                  <strong className="font-semibold text-light-on-surface">
                    corporate real estate advisory Gurgaon
                  </strong>
                  . In a market often crowded with fragmented brokers, we
                  operate as strategic real estate consultants—aligning every
                  square foot we lease, build, or manage with your long-term
                  business objectives.
                </p>
                <p>
                  With deep roots in the NCR property landscape, our leadership
                  team combines years of institutional{" "}
                  <strong className="font-semibold text-light-on-surface">
                    commercial leasing advisory Gurgaon
                  </strong>{" "}
                  experience with hands-on execution capabilities. Whether you
                  are evaluating a{" "}
                  <strong className="font-semibold text-light-on-surface">
                    commercial space for rent in Gurgaon
                  </strong>
                  , setting up{" "}
                  <strong className="font-semibold text-light-on-surface">
                    corporate workspaces Gurgaon
                  </strong>
                  , or housing international talent, our{" "}
                  <strong className="font-semibold text-light-on-surface">
                    corporate leasing advisory Gurgaon
                  </strong>{" "}
                  team treats your transaction like our own investment.
                </p>
                <p>
                  <strong className="font-semibold text-light-on-surface">
                    Ready to optimize your real estate strategy?
                  </strong>{" "}
                  Connect with Flexettle&apos;s{" "}
                  <strong className="font-semibold text-light-on-surface">
                    corporate real estate advisory Gurgaon
                  </strong>{" "}
                  specialists today to schedule a personalized consultation.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-md pt-2">
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  <span>Book Consultation</span>
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </a>
                <Link
                  href="/about-us"
                  className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  <span>Learn More About Flexettle</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="rounded-lg border border-light-outline-variant bg-light-surface overflow-hidden">
                <div className="aspect-[8/7] w-full bg-light-surface-container-low overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/about-profile.webp"
                    alt="Flexettle Corporate Real Estate Advisor in Gurgaon"
                    width={800}
                    height={704}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <figcaption className="p-5 bg-light-surface border-t border-light-outline-variant flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                      Corporate Real Estate Advisor
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Flexettle · Gurugram &amp; Delhi NCR
                    </span>
                  </div>
                  <Link
                    href="/about-us"
                    className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:text-light-primary-hover shrink-0"
                  >
                    <span>About Us</span>
                    <span
                      className="material-symbols-outlined text-[16px]"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </Link>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Other Ventures */}
      <section
        id="other-ventures"
        className="bg-light-surface border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Flexettle Ecosystem
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Other Ventures
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <a
              href={flexespacesHref}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md transition-colors duration-state-change"
            >
              <div className="flex items-start gap-gutter-md">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    corporate_fare
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Flexespaces
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Coworking + Coliving
                  </p>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-[20px] text-light-primary shrink-0"
                aria-hidden="true"
              >
                open_in_new
              </span>
            </a>

            <a
              href={flexewealthHref}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md transition-colors duration-state-change"
            >
              <div className="flex items-start gap-gutter-md">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    account_balance
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Flexewealth
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Real estate portfolio management
                  </p>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-[20px] text-light-primary shrink-0"
                aria-hidden="true"
              >
                open_in_new
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* 6 & 7. Featured Commercial Hubs and Residences + Prime Gurgaon Corridors */}
      <FeaturedPropertiesSection
        properties={properties}
        corridors={corridors}
      />

      {/* 8. Testimonies */}
      {testimonials.length > 0 && (
        <section
          id="testimonials"
          className="bg-light-surface border-b border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                Client Testimonials
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Trusted by Global Corporates &amp; Expat Leaders
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                How multinational operations heads and Japanese &amp; Korean
                corporate teams partner with Flexettle across Gurugram.
              </p>
            </div>
            <TestimonialsCarousel items={testimonials} />
          </div>
        </section>
      )}

      {/* 9. Book a 15 mins Call (reordered above News, Blogs & Articles) */}
      <VideoCallBooking
        id="contact"
        className="bg-light-surface-container-low border-b border-light-outline-variant"
      />

      {/* 10. News, Blogs & Articles */}
      {latestBlogs.length > 0 && (
        <section
          id="journal"
          className="bg-light-surface border-b border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm max-w-2xl">
                <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                  Flexettle Journal
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                  News, Blogs &amp; Articles
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Research-backed perspectives on Grade-A commercial leasing,
                  flexible workspaces, and corporate relocation across Gurugram.
                </p>
              </div>
              <Link
                href="/blogs"
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-light-primary-hover shrink-0"
              >
                <span>View All Articles</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
              {latestBlogs.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blogs/${post.slug}`}
                  className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg overflow-hidden flex flex-col justify-between transition-colors duration-state-change"
                >
                  <div>
                    {post.coverImage && (
                      <img
                        src={post.coverImage}
                        alt={post.featuredImageAlt || post.title}
                        width={640}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-48 object-cover border-b border-light-outline-variant"
                      />
                    )}
                    <div className="p-6 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-light-primary">
                          {post.category}
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                          {post.readTime}
                        </span>
                      </div>
                      <h3 className="font-headline text-title-lg text-light-on-surface">
                        {post.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                    <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                      {formatDisplayDate(post.publishDate)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-label text-label-md text-light-primary">
                      <span>Read Article</span>
                      <span
                        className="material-symbols-outlined text-[16px]"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Optional Additional CMS Page Builder Sections on Home */}
      <PageSectionsRenderer
        sections={page?.content.sections || []}
        globalTestimonials={settings.global_testimonials}
        globalFaqs={settings.global_faqs}
        whatsappHref={settings.site_global.whatsappHref}
        phoneDisplay={settings.site_global.phoneDisplay}
      />

      {/* 11. Partnerships & Collaborations */}
      <section
        id="partnerships"
        className="bg-light-surface-container-low"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
          <div className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-xl lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                Associate With Us
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface text-balance">
                Partnerships &amp; Collaborations
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                We collaborate with Developers, Flex Space Operators, Property
                Owners, and Realtors / Channel Partners across Gurgaon and Delhi
                NCR on institutional mandates, asset monetization, and joint
                ventures.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
              <PartnerInquiryTrigger
                label="Partner With Us"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              />
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span>Explore Services</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
