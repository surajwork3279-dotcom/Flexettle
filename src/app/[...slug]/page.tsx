import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdminSession } from "@/lib/adminAuth";
import { getAllSettings, getPageBySlug } from "@/lib/db/repositories";
import { buildMetadataFromPageRecord } from "@/lib/seo/metadata";
import { buildAutoFaqSchema } from "@/lib/seo/schema-validator";
import type { FaqSectionData, SchemaEntity } from "@/lib/cmsTypes";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";

export const dynamic = "force-dynamic";

async function resolveDynamicPage(
  slugParts: string[],
  isPreviewParam: boolean
) {
  const pathStr = `/${slugParts.join("/")}`;
  const page = await getPageBySlug(pathStr);
  if (!page) return { page: null, isDraftPreview: false };

  if (page.status === "published") {
    return { page, isDraftPreview: false };
  }

  if (isPreviewParam) {
    const session = await getAdminSession();
    if (session) {
      return { page, isDraftPreview: true };
    }
  }

  return { page: null, isDraftPreview: false };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const [{ slug }, sp, settings] = await Promise.all([
    params,
    searchParams,
    getAllSettings(),
  ]);
  const { page, isDraftPreview } = await resolveDynamicPage(
    slug,
    sp?.preview === "1"
  );
  if (!page) {
    return { title: "Page Not Found | Flexettle", robots: { index: false, follow: false } };
  }
  return buildMetadataFromPageRecord(page, settings.site_global, settings.tracking, {
    forceNoIndex: isDraftPreview,
  });
}

export default async function DynamicCmsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const [{ slug }, sp, settings] = await Promise.all([
    params,
    searchParams,
    getAllSettings(),
  ]);

  const { page, isDraftPreview } = await resolveDynamicPage(
    slug,
    sp?.preview === "1"
  );
  if (!page) notFound();

  const autoSchemas: SchemaEntity[] = [];
  const faqSections = (page.content.sections || []).filter(
    (s): s is FaqSectionData =>
      s.type === "faq" && s.visible !== false && s.autoEmitFaqSchema
  );
  for (const fsec of faqSections) {
    const list =
      fsec.sourceMode === "global" ? settings.global_faqs : fsec.items || [];
    const schema = buildAutoFaqSchema(list);
    if (schema) autoSchemas.push(schema);
  }

  const hasBannerH1 = (page.content.sections || []).some(
    (s) => s.visible !== false && s.type === "banner" && s.headingLevel === "h1"
  );

  return (
    <main id="top" className="flex-1 flex flex-col">
      <JsonLdScripts schemas={page.schemas} autoSchemas={autoSchemas} />

      {isDraftPreview && (
        <div className="bg-light-primary text-light-on-primary px-5 py-2.5 text-center font-label text-label-md">
          Draft Preview Mode ({page.status.toUpperCase()}) — Not visible to public visitors (`noindex, nofollow`)
        </div>
      )}

      {!hasBannerH1 && (page.content.h1 || page.title) && (
        <section className="bg-light-surface border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm flex flex-col gap-gutter-sm">
            {page.content.heroEyebrow && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md w-fit">
                {page.content.heroEyebrow}
              </span>
            )}
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              {page.content.h1 || page.title}
            </h1>
            {page.content.intro && (
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-3xl text-pretty">
                {page.content.intro}
              </p>
            )}
          </div>
        </section>
      )}

      <PageSectionsRenderer
        sections={page.content.sections || []}
        globalTestimonials={settings.global_testimonials}
        globalFaqs={settings.global_faqs}
        whatsappHref={settings.site_global.whatsappHref}
        phoneDisplay={settings.site_global.phoneDisplay}
      />
    </main>
  );
}
