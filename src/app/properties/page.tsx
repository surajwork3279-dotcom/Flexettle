import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertiesCatalog } from "@/components/PropertiesCatalog";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";
import { getLiveCorridors, getLiveProperties } from "@/lib/cmsStore";
import { getAllSettings, getPageBySlug } from "@/lib/db/repositories";
import { buildMetadataFromPageRecord } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    getPageBySlug("/properties"),
    getAllSettings(),
  ]);
  if (page) {
    return buildMetadataFromPageRecord(page, settings.site_global, settings.tracking);
  }
  return {
    title: "Properties in Gurugram — Verified Residences & Commercial Hubs | Flexettle",
  };
}

export default async function PropertiesPage() {
  const [properties, corridors, page, settings] = await Promise.all([
    getLiveProperties(),
    getLiveCorridors(),
    getPageBySlug("/properties"),
    getAllSettings(),
  ]);

  return (
    <>
      <JsonLdScripts schemas={page?.schemas} />
      <Suspense
        fallback={
          <main className="flex-1 bg-light-surface">
            <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-lg">
              <p className="font-body text-body-md text-light-on-surface-variant">
                Loading verified property catalog...
              </p>
            </div>
          </main>
        }
      >
        <PropertiesCatalog properties={properties} corridors={corridors} />
      </Suspense>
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
