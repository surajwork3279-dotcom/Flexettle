import type { Metadata } from "next";
import Link from "next/link";
import { FEATURED_BLOG_POST } from "@/data/flexettle";
import { VideoCallBooking } from "@/components/VideoCallBooking";

export const metadata: Metadata = {
  title: "Coworking vs Managed Office vs Business Centre | Flexettle",
  description:
    "Compare coworking spaces, managed offices, and business centres in Gurgaon across exclusivity, branding, ideal team size, move-in timeline, and OpEx economics.",
};

export default function FeaturedBlogPostPage() {
  return (
    <main id="top" className="flex-1">
      <article>
        <section className="bg-light-surface border-b border-light-outline-variant">
          <div className="max-w-5xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-md">
            <Link
              href="/blogs"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:text-light-primary-hover w-fit"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to All Blogs</span>
            </Link>

            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
                {FEATURED_BLOG_POST.category}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {FEATURED_BLOG_POST.readTime}
              </span>
            </div>

            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              {FEATURED_BLOG_POST.title}
            </h1>

            <div className="flex flex-col gap-gutter-md pt-2">
              {FEATURED_BLOG_POST.intro.map((p, i) => (
                <p
                  key={i}
                  className="font-body text-body-lg text-light-on-surface-variant leading-relaxed"
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* Side-by-Side Comparison Matrix */}
        <section className="bg-light-surface-container-low border-b border-light-outline-variant">
          <div className="max-w-5xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Side-by-Side Comparison: Coworking vs. Business Centre vs. Managed
              Office
            </h2>

            <div className="overflow-x-auto bg-light-surface border border-light-outline-variant rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                    <th className="p-gutter-md font-label text-label-md text-light-on-surface uppercase">
                      Dimension
                    </th>
                    <th className="p-gutter-md font-label text-label-md text-light-on-surface uppercase">
                      Coworking Space
                    </th>
                    <th className="p-gutter-md font-label text-label-md text-light-on-surface uppercase">
                      Business Centre
                    </th>
                    <th className="p-gutter-md font-label text-label-md text-light-primary uppercase">
                      Managed Office
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {FEATURED_BLOG_POST.comparisonRows.map((row) => (
                    <tr
                      key={row.dimension}
                      className="border-b last:border-b-0 border-light-outline-variant"
                    >
                      <td className="p-gutter-md font-title text-body-sm text-light-on-surface font-semibold">
                        {row.dimension}
                      </td>
                      <td className="p-gutter-md font-body text-body-sm text-light-on-surface-variant">
                        {row.coworking}
                      </td>
                      <td className="p-gutter-md font-body text-body-sm text-light-on-surface-variant">
                        {row.businessCentre}
                      </td>
                      <td className="p-gutter-md font-body text-body-sm text-light-on-surface">
                        {row.managedOffice}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Growth Stages & Financial Benefits */}
        <section className="bg-light-surface border-b border-light-outline-variant">
          <div className="max-w-5xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Bootstrapped to Series A: Choosing by Growth Stage
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                {FEATURED_BLOG_POST.stages.map((s) => (
                  <div
                    key={s.stage}
                    className="border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2"
                  >
                    <h3 className="font-title text-title-md text-light-primary">
                      {s.stage}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {s.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Beating High Upfront Costs: Zero CapEx Benefits
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                {FEATURED_BLOG_POST.financialBenefits.map((b) => (
                  <div
                    key={b.title}
                    className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2"
                  >
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {b.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {b.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Frequently Asked Questions
              </h2>
              <div className="flex flex-col gap-gutter-md">
                {FEATURED_BLOG_POST.faqs.map((faq) => (
                  <div
                    key={faq.question}
                    className="border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-2"
                  >
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {faq.question}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </article>

      <VideoCallBooking id="contact" />
    </main>
  );
}
