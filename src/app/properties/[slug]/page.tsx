import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyDetailView } from "@/components/PropertyDetailView";
import { getLivePropertyBySlug } from "@/lib/cmsStore";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getLivePropertyBySlug(slug);
  if (!property) {
    return { title: "Property Not Found | Flexettle" };
  }
  return {
    title: `${property.name} — Property Detail View | Flexettle`,
    description: property.shortDescription,
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getLivePropertyBySlug(slug);
  if (!property) notFound();

  return <PropertyDetailView property={property} />;
}
