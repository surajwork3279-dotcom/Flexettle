import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertiesCatalog } from "@/components/PropertiesCatalog";
import { getLiveCorridors, getLiveProperties } from "@/lib/cmsStore";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Properties in Gurgaon — Verified Residences & Commercial Hubs | Flexettle",
  description:
    "Explore verified residential and commercial corporate real estate properties in Gurgaon across Golf Course Road, Cyber City, MG Road, and Sector 44.",
};

export default async function PropertiesPage() {
  const [properties, corridors] = await Promise.all([
    getLiveProperties(),
    getLiveCorridors(),
  ]);

  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-light-surface">
          <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-lg">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Loading verified property catalog...
            </p>
          </div>
        </main>
      }
    >
      <PropertiesCatalog properties={properties} corridors={corridors} />
    </Suspense>
  );
}
