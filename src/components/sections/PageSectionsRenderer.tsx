import Link from "next/link";
import { SITE_INFO } from "@/data/flexettle";
import type {
  FaqSectionItem,
  PageSection,
  SectionCtaButton,
  TestimonialItem,
} from "@/lib/cmsTypes";
import { CalBookingEmbed } from "@/components/CalBookingEmbed";
import {
  FaqAccordionList,
  TestimonialsCarousel,
} from "./InteractiveSections";

function CtaButton({ cta }: { cta: SectionCtaButton }) {
  const isPrimary = cta.variant !== "secondary";
  const cls = isPrimary
    ? "inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change"
    : "inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change";

  const isExternal =
    cta.openInNewTab ||
    /^https?:\/\//i.test(cta.href) ||
    cta.href.startsWith("mailto:") ||
    cta.href.startsWith("tel:");

  if (isExternal) {
    return (
      <a
        href={cta.href}
        target={cta.openInNewTab ? "_blank" : undefined}
        rel={cta.openInNewTab ? "noopener noreferrer" : undefined}
        className={cls}
      >
        <span>{cta.label}</span>
      </a>
    );
  }
  return (
    <Link href={cta.href || "/"} className={cls}>
      <span>{cta.label}</span>
    </Link>
  );
}

export function PageSectionsRenderer({
  sections,
  globalTestimonials = [],
  globalFaqs = [],
  whatsappHref = SITE_INFO.whatsappHref,
  phoneDisplay = SITE_INFO.phoneDisplay,
}: {
  sections: PageSection[];
  globalTestimonials?: TestimonialItem[];
  globalFaqs?: FaqSectionItem[];
  whatsappHref?: string;
  phoneDisplay?: string;
}) {
  const visibleSections = (sections || []).filter((s) => s.visible !== false);
  if (visibleSections.length === 0) return null;

  return (
    <>
      {visibleSections.map((section) => {
        const bgClass =
          section.surface === "slate"
            ? "bg-light-surface-container-low"
            : "bg-light-surface";

        switch (section.type) {
          case "banner": {
            const HeadingTag = section.headingLevel === "h1" ? "h1" : "h2";
            const isCenter = section.alignment === "center" && !section.imageUrl;
            return (
              <section
                key={section.id}
                className={`${bgClass} border-b border-light-outline-variant`}
              >
                <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
                  <div
                    className={
                      section.imageUrl
                        ? "grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center"
                        : `flex flex-col gap-gutter-md ${isCenter ? "items-center text-center max-w-3xl mx-auto" : "max-w-3xl"}`
                    }
                  >
                    <div
                      className={
                        section.imageUrl
                          ? "lg:col-span-7 flex flex-col gap-gutter-md"
                          : `flex flex-col gap-gutter-md ${isCenter ? "items-center" : ""}`
                      }
                    >
                      {section.eyebrow && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md w-fit">
                          {section.eyebrow}
                        </span>
                      )}
                      <HeadingTag
                        className={`font-headline ${
                          section.headingLevel === "h1"
                            ? "text-display-lg-mobile lg:text-display-lg"
                            : "text-headline-lg-mobile lg:text-headline-lg"
                        } text-light-on-surface text-balance`}
                      >
                        {section.heading}
                      </HeadingTag>
                      {section.subheading && (
                        <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                          {section.subheading}
                        </p>
                      )}
                      {(section.primaryCta?.label ||
                        section.secondaryCta?.label) && (
                        <div className="flex flex-wrap items-center gap-gutter-md pt-2">
                          {section.primaryCta?.label && (
                            <CtaButton
                              cta={{ ...section.primaryCta, variant: "primary" }}
                            />
                          )}
                          {section.secondaryCta?.label && (
                            <CtaButton
                              cta={{
                                ...section.secondaryCta,
                                variant: "secondary",
                              }}
                            />
                          )}
                        </div>
                      )}
                    </div>

                    {section.imageUrl && (
                      <figure className="lg:col-span-5 rounded-lg border border-light-outline-variant bg-light-surface overflow-hidden">
                        <img
                          src={section.imageUrl}
                          alt={section.imageAlt || section.heading}
                          width={800}
                          height={540}
                          fetchPriority={
                            section.headingLevel === "h1" ? "high" : undefined
                          }
                          loading={
                            section.headingLevel === "h1" ? "eager" : "lazy"
                          }
                          decoding="async"
                          className="w-full h-72 lg:h-96 object-cover"
                        />
                        {section.imageCaption && (
                          <figcaption className="px-4 py-3 border-t border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
                            {section.imageCaption}
                          </figcaption>
                        )}
                      </figure>
                    )}
                  </div>
                </div>
              </section>
            );
          }

          case "text_image": {
            const mediaLeft = section.mediaPosition === "left";
            return (
              <section
                key={section.id}
                className={`${bgClass} border-b border-light-outline-variant`}
              >
                <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
                  <div
                    className={`lg:col-span-6 flex flex-col gap-gutter-md ${
                      mediaLeft ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    {section.eyebrow && (
                      <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                        {section.eyebrow}
                      </span>
                    )}
                    <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface text-balance">
                      {section.heading}
                    </h2>
                    <div
                      className="blog-prose"
                      dangerouslySetInnerHTML={{ __html: section.bodyHtml }}
                    />
                    {section.cta?.label && (
                      <div className="pt-2">
                        <CtaButton cta={section.cta} />
                      </div>
                    )}
                  </div>

                  {section.imageUrl && (
                    <figure
                      className={`lg:col-span-6 rounded-lg border border-light-outline-variant bg-light-surface overflow-hidden ${
                        mediaLeft ? "lg:order-1" : "lg:order-2"
                      }`}
                    >
                      <img
                        src={section.imageUrl}
                        alt={section.imageAlt || section.heading}
                        width={800}
                        height={540}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-72 lg:h-96 object-cover"
                      />
                      {section.imageCaption && (
                        <figcaption className="px-4 py-3 border-t border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
                          {section.imageCaption}
                        </figcaption>
                      )}
                    </figure>
                  )}
                </div>
              </section>
            );
          }

          case "services_grid":
            return (
              <section
                key={section.id}
                className={`${bgClass} border-b border-light-outline-variant`}
              >
                <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
                  <div className="flex flex-col gap-gutter-sm max-w-2xl">
                    {section.eyebrow && (
                      <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                        {section.eyebrow}
                      </span>
                    )}
                    <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                      {section.heading}
                    </h2>
                    {section.intro && (
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {section.intro}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                    {(section.cards || []).map((card) => (
                      <div
                        key={card.id}
                        className="rounded-lg bg-light-surface border border-light-outline-variant p-6 flex flex-col justify-between gap-gutter-md"
                      >
                        <div className="flex flex-col gap-3">
                          {card.imageUrl && (
                            <img
                              src={card.imageUrl}
                              alt={card.imageAlt || card.title}
                              width={640}
                              height={400}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-44 object-cover rounded-md border border-light-outline-variant"
                            />
                          )}
                          <div className="flex items-center justify-between gap-2">
                            <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                              <span
                                className="material-symbols-outlined text-[20px]"
                                aria-hidden="true"
                              >
                                {card.icon || "apartment"}
                              </span>
                            </div>
                            {card.badge && (
                              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                                {card.badge}
                              </span>
                            )}
                          </div>
                          <h3 className="font-headline text-title-lg text-light-on-surface">
                            {card.title}
                          </h3>
                          {card.description && (
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                              {card.description}
                            </p>
                          )}
                          {card.bullets && card.bullets.length > 0 && (
                            <ul className="flex flex-col gap-1.5 pt-2 border-t border-light-outline-variant">
                              {card.bullets.map((b, i) => (
                                <li
                                  key={i}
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
                        {card.ctaLabel && card.ctaHref && (
                          <Link
                            href={card.ctaHref}
                            className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:text-light-primary-hover pt-2"
                          >
                            <span>{card.ctaLabel}</span>
                            <span
                              className="material-symbols-outlined text-[16px]"
                              aria-hidden="true"
                            >
                              arrow_forward
                            </span>
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );

          case "location_block":
            return (
              <section
                key={section.id}
                className={`${bgClass} border-b border-light-outline-variant`}
              >
                <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
                  <div className="flex flex-col gap-gutter-sm max-w-2xl">
                    {section.eyebrow && (
                      <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                        {section.eyebrow}
                      </span>
                    )}
                    <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                      {section.heading}
                    </h2>
                    {section.intro && (
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {section.intro}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                    {(section.locations || []).map((loc) => (
                      <article
                        key={loc.id}
                        className="rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          {loc.imageUrl && (
                            <figure>
                              <img
                                src={loc.imageUrl}
                                alt={loc.imageAlt || loc.name}
                                width={640}
                                height={400}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-52 object-cover border-b border-light-outline-variant"
                              />
                              {loc.imageCaption && (
                                <figcaption className="px-4 py-1.5 bg-light-surface-container-low border-b border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
                                  {loc.imageCaption}
                                </figcaption>
                              )}
                            </figure>
                          )}
                          <div className="p-6 flex flex-col gap-3">
                            {loc.badges && loc.badges.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {loc.badges.map((badge, i) => (
                                  <span
                                    key={i}
                                    className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm"
                                  >
                                    {badge}
                                  </span>
                                ))}
                              </div>
                            )}
                            <div>
                              <h3 className="font-headline text-title-lg text-light-on-surface">
                                {loc.name}
                              </h3>
                              {loc.tagline && (
                                <p className="font-body text-body-sm text-light-primary">
                                  {loc.tagline}
                                </p>
                              )}
                            </div>
                            {loc.address && (
                              <p className="flex items-start gap-1.5 font-body text-body-sm text-light-on-surface-variant">
                                <span
                                  className="material-symbols-outlined text-[16px] text-light-primary mt-0.5 shrink-0"
                                  aria-hidden="true"
                                >
                                  location_on
                                </span>
                                <span>{loc.address}</span>
                              </p>
                            )}
                            {loc.metrics && loc.metrics.length > 0 && (
                              <ul className="flex flex-col gap-1 pt-2 border-t border-light-outline-variant">
                                {loc.metrics.map((m, i) => (
                                  <li
                                    key={i}
                                    className="font-body text-body-sm text-light-on-surface"
                                  >
                                    • {m}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>

                        <div className="px-6 py-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-3">
                          {loc.ctaLabel && loc.ctaHref ? (
                            <Link
                              href={loc.ctaHref}
                              className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:text-light-primary-hover"
                            >
                              <span>{loc.ctaLabel}</span>
                              <span
                                className="material-symbols-outlined text-[16px]"
                                aria-hidden="true"
                              >
                                arrow_forward
                              </span>
                            </Link>
                          ) : (
                            <span />
                          )}
                          {loc.mapUrl && (
                            <a
                              href={loc.mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
                            >
                              <span>Map</span>
                              <span
                                className="material-symbols-outlined text-[14px]"
                                aria-hidden="true"
                              >
                                open_in_new
                              </span>
                            </a>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            );

          case "testimonials": {
            const list =
              section.sourceMode === "global"
                ? globalTestimonials
                : section.items || [];
            if (list.length === 0) return null;
            return (
              <section
                key={section.id}
                className={`${bgClass} border-b border-light-outline-variant`}
              >
                <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
                  <div className="flex flex-col gap-gutter-sm max-w-2xl">
                    {section.eyebrow && (
                      <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                        {section.eyebrow}
                      </span>
                    )}
                    <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                      {section.heading}
                    </h2>
                    {section.intro && (
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {section.intro}
                      </p>
                    )}
                  </div>
                  <TestimonialsCarousel items={list} />
                </div>
              </section>
            );
          }

          case "faq": {
            const list =
              section.sourceMode === "global" ? globalFaqs : section.items || [];
            if (list.length === 0) return null;
            return (
              <section
                key={section.id}
                className={`${bgClass} border-b border-light-outline-variant`}
              >
                <div className="max-w-4xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-lg">
                  <div className="flex flex-col gap-gutter-sm">
                    {section.eyebrow && (
                      <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                        {section.eyebrow}
                      </span>
                    )}
                    <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                      {section.heading}
                    </h2>
                    {section.intro && (
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {section.intro}
                      </p>
                    )}
                  </div>
                  <FaqAccordionList items={list} />
                </div>
              </section>
            );
          }

          case "cta":
            return (
              <section
                key={section.id}
                className={`${bgClass} border-b border-light-outline-variant`}
              >
                <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
                  <div className="rounded-lg bg-light-surface border border-light-outline-variant p-gutter-xl lg:p-12 flex flex-col gap-gutter-lg">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
                      <div className="flex flex-col gap-gutter-sm max-w-2xl">
                        {section.eyebrow && (
                          <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                            {section.eyebrow}
                          </span>
                        )}
                        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface">
                          {section.heading}
                        </h2>
                        {section.description && (
                          <p className="font-body text-body-md text-light-on-surface-variant">
                            {section.description}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
                        {section.primaryCta?.label && (
                          <CtaButton
                            cta={{ ...section.primaryCta, variant: "primary" }}
                          />
                        )}
                        {section.secondaryCta?.label && (
                          <CtaButton
                            cta={{
                              ...section.secondaryCta,
                              variant: "secondary",
                            }}
                          />
                        )}
                        {section.includeWhatsappButton && (
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg tabular-nums transition-colors duration-state-change"
                          >
                            <span
                              className="material-symbols-outlined text-[18px]"
                              aria-hidden="true"
                            >
                              chat
                            </span>
                            <span>WhatsApp {phoneDisplay}</span>
                          </a>
                        )}
                      </div>
                    </div>
                    {section.includeBookingEmbed && <CalBookingEmbed />}
                  </div>
                </div>
              </section>
            );

          case "rich_text":
            return (
              <section
                key={section.id}
                className={`${bgClass} border-b border-light-outline-variant`}
              >
                <div className="max-w-4xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-md">
                  {section.eyebrow && (
                    <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
                      {section.eyebrow}
                    </span>
                  )}
                  {section.heading && (
                    <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface">
                      {section.heading}
                    </h2>
                  )}
                  <div
                    className="blog-prose"
                    dangerouslySetInnerHTML={{ __html: section.bodyHtml }}
                  />
                </div>
              </section>
            );

          default:
            return null;
        }
      })}
    </>
  );
}
