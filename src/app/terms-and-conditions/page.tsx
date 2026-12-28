import type { Metadata } from "next";
import { SITE_INFO } from "@/data/flexettle";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";
import { getAllSettings, getPageBySlug } from "@/lib/db/repositories";
import { buildMetadataFromPageRecord } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    getPageBySlug("/terms-and-conditions"),
    getAllSettings(),
  ]);
  if (page) {
    return buildMetadataFromPageRecord(page, settings.site_global, settings.tracking);
  }
  return { title: "Terms & Conditions | Flexettle" };
}

const TERMS_SECTIONS = [
  {
    title: "Acceptance of Terms",
    body: "By accessing and using Flexettle.com, you accept and agree to be bound by these terms and conditions. If you do not agree to these terms, please do not use this website.",
  },
  {
    title: "Modifications to Terms",
    body: "Flexettle.com reserves the right to modify these terms at any time. Your continued use of the website after such modifications constitutes your acceptance of the updated terms.",
  },
  {
    title: "Use of the Website",
    body: "You agree to use this website only for lawful purposes and in a manner that does not infringe the rights of, restrict, or inhibit anyone else's use and enjoyment of the website.",
  },
  {
    title: "Intellectual Property",
    body: "All content on this website, including text, graphics, logos, and images, is the property of Flexettle.com or its content suppliers and is protected by applicable copyright, trademark, and intellectual property laws.",
  },
  {
    title: "Website Content & Indicative Pricing",
    body: "All property information and indicative currency conversions provided on this website are prepared in good faith. Final lease, purchase, and managed terms are subject to formal verification and written agreement.",
  },
  {
    title: "Limitation of Liability",
    body: "Flexettle.com and Gangaur Realtech and Relocations Pvt Ltd shall not be liable for any indirect, incidental, punitive, or consequential damages arising from the use of this website.",
  },
  {
    title: "Governing Law",
    body: "These terms and conditions are governed by and construed in accordance with the laws of India. Any disputes relating to these terms shall be subject to the exclusive jurisdiction of the courts of Gurugram, Haryana, India.",
  },
];

export default async function TermsPage() {
  const [page, settings] = await Promise.all([
    getPageBySlug("/terms-and-conditions"),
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
            Terms &amp; Conditions
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
            Welcome to Flexettle.com, powered by {SITE_INFO.legalEntity}. By
            accessing and using this website, you agree to comply with and be
            bound by the following terms and conditions.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-6">
        {TERMS_SECTIONS.map((sec, idx) => (
          <div key={sec.title} className="flex flex-col gap-1.5">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              {idx + 1}. {sec.title}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
              {sec.body}
            </p>
          </div>
        ))}

        <p className="pt-4 border-t border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
          For questions regarding these terms, contact us via{" "}
          <a
            href={SITE_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-light-primary hover:underline font-medium"
          >
            WhatsApp ({SITE_INFO.phoneDisplay})
          </a>
          .
        </p>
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
