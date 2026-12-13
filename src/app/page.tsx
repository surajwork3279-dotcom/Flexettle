import {
  ExpatDesksSection,
  FeaturedPropertiesSection,
  ServicesDirectorySection,
} from "@/components/HomeInteractiveSections";
import { HeroPropertyCarousel } from "@/components/HeroPropertyCarousel";
import { VideoCallBooking } from "@/components/VideoCallBooking";
import { getLiveCorridors, getLiveProperties } from "@/lib/cmsStore";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [properties, corridors] = await Promise.all([
    getLiveProperties(),
    getLiveCorridors(),
  ]);

  return (
    <main id="top" className="flex-1">
      {/* Executive Hero Section */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm lg:py-section-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="flex items-center gap-gutter-sm">
                <span
                  role="status"
                  className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container"
                >
                  <span className="font-label text-label-md">
                    Gurgaon &amp; Delhi NCR · Est. 2022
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
                across Gurgaon.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-2">
                <a
                  href="#expat-desks"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    public
                  </span>
                  <span className="font-label text-label-lg">
                    Explore Japan &amp; Korea Desks
                  </span>
                </a>

                <a
                  href="#properties"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-surface text-light-primary border border-light-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
                >
                  <span className="font-label text-label-lg">
                    View Verified Properties
                  </span>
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

      {/* Featured Properties & Gurgaon Corridors */}
      <FeaturedPropertiesSection
        properties={properties}
        corridors={corridors}
      />

      {/* Book a 15-Minute Video Call Section */}
      <VideoCallBooking id="contact" />
    </main>
  );
}
