import Link from "next/link";
import {
  ExpatDesksSection,
  FeaturedPropertiesSection,
  ServicesDirectorySection,
} from "@/components/HomeInteractiveSections";
import { HeroPropertyCarousel } from "@/components/HeroPropertyCarousel";
import { VideoCallBooking } from "@/components/VideoCallBooking";
import {
  getLiveBlogs,
  getLiveCorridors,
  getLiveProperties,
} from "@/lib/cmsStore";
import { formatDisplayDate } from "@/lib/cmsTypes";

const TESTIMONIALS = [
  {
    initials: "KT",
    name: "Kenji Takahashi",
    role: "Managing Director · Japanese Automotive MNC",
    location: "DLF Cyber City & Golf Course Road",
    tag: "Japan Desk",
    quote:
      "Flexettle handled both our 12,000 sq. ft. Gurugram headquarters lease and executive residences for six relocating Japanese families. Their compliance rigor and landlord coordination saved us months.",
  },
  {
    initials: "JP",
    name: "Jisoo Park",
    role: "Head of India Operations · Korean Tech Enterprise",
    location: "Sector 54 & MG Road, Gurugram",
    tag: "Korea Desk",
    quote:
      "From shortlisting gated communities near KoreaTown to completing FRRO documentation and turnkey furniture setup, the Korea Desk made our team's transition to Gurugram effortless.",
  },
  {
    initials: "AM",
    name: "Ananya Malhotra",
    role: "VP, Workplace & Real Estate · Global Consulting Firm",
    location: "Golf Course Extension Road",
    tag: "Corporate Leasing",
    quote:
      "What sets Flexettle apart is institutional transparency. Every Grade-A commercial benchmark, lease clause, and managed workspace comparison was delivered clearly with zero hidden surprises.",
  },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [properties, corridors, blogs] = await Promise.all([
    getLiveProperties(),
    getLiveCorridors(),
    getLiveBlogs({ includeDrafts: false }),
  ]);
  const latestBlogs = blogs.slice(0, 3);

  return (
    <main id="top" className="flex-1">
      {/* Executive Hero Section */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="flex items-center gap-gutter-sm">
                <span
                  role="status"
                  className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container"
                >
                  <span className="font-label text-label-md">
                    Gurugram &amp; Delhi NCR · Est. 2022
                  </span>
                </span>
              </div>

              <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                Trusted Corporate Real Estate &amp; Expat Advisory
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Settle + Scale with Flexibility. We partner with multinational
                corporations, institutional investors, and dedicated{" "}
                <strong className="font-semibold text-light-on-surface">
                  Japanese
                </strong>{" "}
                and{" "}
                <strong className="font-semibold text-light-on-surface">
                  Korean
                </strong>{" "}
                corporate teams for Grade-A workspaces and executive residences
                across Gurugram.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-2">
                <a
                  href="#expat-desks"
                  className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    public
                  </span>
                  <span>Explore Japan &amp; Korea Desks</span>
                </a>

                <a
                  href="#properties"
                  className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  <span>View Verified Properties</span>
                </a>
              </div>

              {/* Key Institutional Metrics */}
              <div className="grid grid-cols-3 gap-gutter-lg pt-gutter-lg border-t border-light-outline-variant max-w-xl">
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">
                    2
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Dedicated Japan &amp; Korea Desks
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    {properties.length}+
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Verified Commercial &amp; Living Hubs
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    13
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    End-to-End Advisory Pillars
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroPropertyCarousel properties={properties} />
            </div>
          </div>
        </div>
      </section>

      {/* Flagship Focus: Dedicated Japanese & Korean Advisory Desks */}
      <ExpatDesksSection />

      {/* Full Corporate Services Directory */}
      <ServicesDirectorySection />

      {/* Featured Properties & Gurugram Corridors */}
      <FeaturedPropertiesSection
        properties={properties}
        corridors={corridors}
      />

      {/* Client Testimonials */}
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {TESTIMONIALS.map((item) => (
              <article
                key={item.name}
                className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-0.5 text-light-primary"
                      aria-label="5 out of 5 stars"
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span
                          key={i}
                          className="material-symbols-outlined text-[18px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          star
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                      {item.tag}
                    </span>
                  </div>

                  <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-light-outline-variant flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    {item.initials}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {item.name}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {item.role}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                      {item.location}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Latest from Flexettle Journal (Blogs) */}
      {latestBlogs.length > 0 && (
        <section
          id="journal"
          className="bg-light-surface-container-low border-b border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm max-w-2xl">
                <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                  Flexettle Journal
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                  Latest Market Insights &amp; Advisory Guides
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
                        alt={post.title}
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

      {/* Book a 15-Minute Video Call Section */}
      <VideoCallBooking id="contact" />
    </main>
  );
}
