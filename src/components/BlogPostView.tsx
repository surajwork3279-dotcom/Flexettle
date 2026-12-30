import Link from "next/link";
import { resolveBlogFaqs } from "@/lib/blogFaqs";
import { formatDisplayDate, type BlogPost } from "@/lib/cmsTypes";
import { FaqAccordionList } from "@/components/sections/InteractiveSections";
import { VideoCallBooking } from "@/components/VideoCallBooking";

export function BlogPostView({
  post,
  isPreview = false,
}: {
  post: BlogPost;
  isPreview?: boolean;
}) {
  const faqItems = resolveBlogFaqs(post);
  const hasComparison = Boolean(post.comparisonRows && post.comparisonRows.length > 0);
  return (
    <article className="flex-1">
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-md">
          {!isPreview && (
            <Link
              href="/blogs"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:text-light-primary-hover w-fit"
            >
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                arrow_back
              </span>
              <span>Back to Flexettle Journal</span>
            </Link>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
              {post.category}
            </span>
            {post.readTime && (
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {post.readTime}
              </span>
            )}
            {post.publishDate && (
              <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                Published {formatDisplayDate(post.publishDate)}
              </span>
            )}
            {post.updatedAt &&
              formatDisplayDate(post.updatedAt) !==
                formatDisplayDate(post.publishDate) && (
                <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                  · Updated {formatDisplayDate(post.updatedAt)}
                </span>
              )}
            {post.author && (
              <span className="font-body text-body-sm text-light-on-surface-variant">
                By {post.author}
              </span>
            )}
          </div>

          <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
            {post.title || "Untitled Blog Post"}
          </h1>

          {post.excerpt && (
            <p className="font-body text-body-lg text-light-on-surface-variant leading-relaxed">
              {post.excerpt}
            </p>
          )}

          {post.coverImage && (
            <figure className="mt-2 border border-light-outline-variant rounded-lg overflow-hidden bg-light-surface-container-low">
              <img
                src={post.coverImage}
                alt={post.featuredImageAlt || post.title}
                width={1200}
                height={675}
                fetchPriority="high"
                decoding="async"
                className="w-full h-72 lg:h-[420px] object-cover"
              />
              {post.featuredImageCaption && (
                <figcaption className="px-4 py-2.5 bg-light-surface border-t border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
                  {post.featuredImageCaption}
                </figcaption>
              )}
            </figure>
          )}

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface-variant"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Rich Content */}
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-5 md:px-page-margin py-section-sm">
          <div
            className="blog-prose"
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />
        </div>
      </section>

      {/* Optional Comparison Table */}
      {post.comparisonRows && post.comparisonRows.length > 0 && (
        <section className="bg-light-surface-container-low border-b border-light-outline-variant">
          <div className="max-w-5xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Side-by-Side Comparison
            </h2>

            <div className="overflow-x-auto bg-light-surface border border-light-outline-variant rounded-lg">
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
                  {post.comparisonRows.map((row) => (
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
      )}

      {/* FAQ Accordion (Rendered on every blog post) */}
      {faqItems.length > 0 && (
        <section
          id="faqs"
          className={`${
            hasComparison ? "bg-light-surface" : "bg-light-surface-container-low"
          } border-b border-light-outline-variant`}
        >
          <div className="max-w-5xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                Common Questions
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Frequently Asked Questions
              </h2>
            </div>
            <FaqAccordionList items={faqItems} />
          </div>
        </section>
      )}

      {!isPreview && (
        <VideoCallBooking
          id="contact"
          className={
            hasComparison ? "bg-light-surface-container-low" : "bg-light-surface"
          }
        />
      )}
    </article>
  );
}
