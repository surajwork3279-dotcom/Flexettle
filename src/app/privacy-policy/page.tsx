import type { Metadata } from "next";
import { SITE_INFO } from "@/data/flexettle";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";
import { getAllSettings, getPageBySlug } from "@/lib/db/repositories";
import { buildMetadataFromPageRecord } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    getPageBySlug("/privacy-policy"),
    getAllSettings(),
  ]);
  if (page) {
    return buildMetadataFromPageRecord(page, settings.site_global, settings.tracking);
  }
  return { title: "Privacy Policy | Flexettle" };
}

export default async function PrivacyPolicyPage() {
  const [page, settings] = await Promise.all([
    getPageBySlug("/privacy-policy"),
    getAllSettings(),
  ]);

  return (
    <main id="top" className="flex-1 bg-light-surface">
      <JsonLdScripts schemas={page?.schemas} />
      <section className="border-b border-light-outline-variant">
        <div className="max-w-4xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-3">
          <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
            {SITE_INFO.legalEntity}
          </span>
          <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-light-on-surface">
            Privacy Policy
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
            Flexettle.com (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or
            &ldquo;us&rdquo;), powered by {SITE_INFO.legalEntity}, is committed
            to protecting your privacy. This Privacy Policy explains how we
            collect, use, disclose, and safeguard your information when you
            visit our website.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            1. Information We Collect
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
            We may collect personal information that you voluntarily provide
            when you express an interest in our corporate real estate advisory
            services, book a consultation, or contact us directly—including your
            name, corporate email address, postal address, and phone number.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            2. Use of Your Information
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
            We use collected information to deliver and facilitate real estate
            advisory services, respond to inquiries and consultation bookings,
            share requested property portfolios, enforce contractual terms,
            comply with legal obligations, and improve our platform.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            3. Disclosure of Your Information
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
            We may share your information only as necessary with trusted service
            providers, affiliates, or business partners supporting your property
            transaction, where required by applicable law, or with your explicit
            consent.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            4. Security of Your Information
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
            We maintain administrative, technical, and physical safeguards to
            protect your personal information. While we strive to use
            commercially acceptable means to protect your data, no electronic
            transmission can be guaranteed 100% secure.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            5. Contact Us
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
            If you have questions or comments about this Privacy Policy, please
            contact us via{" "}
            <a
              href={SITE_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-light-primary hover:underline font-medium"
            >
              WhatsApp ({SITE_INFO.phoneDisplay})
            </a>{" "}
            or email{" "}
            <a
              href={`mailto:${SITE_INFO.email}`}
              className="text-light-primary hover:underline font-medium"
            >
              {SITE_INFO.email}
            </a>
            .
          </p>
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
