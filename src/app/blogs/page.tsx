import type { Metadata } from "next";
import { getLiveBlogs } from "@/lib/cmsStore";
import { getAllSettings, getPageBySlug } from "@/lib/db/repositories";
import { buildMetadataFromPageRecord } from "@/lib/seo/metadata";
import { BlogsCatalog } from "@/components/BlogsCatalog";
import { JsonLdScripts } from "@/components/seo/JsonLdScripts";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    getPageBySlug("/blogs"),
    getAllSettings(),
  ]);
  if (page) {
    return buildMetadataFromPageRecord(page, settings.site_global, settings.tracking);
  }
  return {
    title: "Flexettle Journal — Corporate Real Estate Insights | Gurugram",
  };
}

export default async function BlogsPage() {
  const [posts, page, settings] = await Promise.all([
    getLiveBlogs({ includeDrafts: false }),
    getPageBySlug("/blogs"),
    getAllSettings(),
  ]);
  return (
    <>
      <JsonLdScripts schemas={page?.schemas} />
      <BlogsCatalog posts={posts} />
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
