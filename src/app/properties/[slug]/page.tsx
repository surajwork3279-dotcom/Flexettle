import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyDetailView } from "@/components/PropertyDetailView";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";
import { getLivePropertyBySlug } from "@/lib/cmsStore";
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
  const [property, page] = await Promise.all([
    getLivePropertyBySlug(slug),
    getPageBySlug(`/properties/${slug}`),
  ]);
  if (!property) {
    return { title: "Property Not Found | Flexettle", robots: { index: false, follow: false } };
  }
  if (page) {
    return buildMetadataFromPageRecord(page, settings.site_global, settings.tracking);
  }
  return buildPageMetadata(
    {
      slugPath: `/properties/${slug}`,
      fallbackTitle: `${property.name} — Property Detail View | Flexettle`,
      fallbackDescription: property.shortDescription,
      fallbackImage: property.heroImage.src,
    },
    settings.site_global,
    settings.tracking
  );
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, settings] = await Promise.all([params, getAllSettings()]);
  const [property, page] = await Promise.all([
    getLivePropertyBySlug(slug),
    getPageBySlug(`/properties/${slug}`),
  ]);
  if (!property) notFound();

  return (
    <>
      <JsonLdScripts schemas={page?.schemas} />
      <PropertyDetailView property={property} />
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
