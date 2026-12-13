import type { FaqItem } from "@/data/flexettle";

export type BlogStatus = "published" | "draft";

export interface BlogComparisonRow {
  dimension: string;
  coworking: string;
  businessCentre: string;
  managedOffice: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  coverImage?: string;
  author: string;
  category: string;
  tags: string[];
  readTime: string;
  publishDate: string;
  status: BlogStatus;
  featured: boolean;
  metaTitle?: string;
  metaDescription?: string;
  comparisonRows?: BlogComparisonRow[];
  faqs?: FaqItem[];
  updatedAt: string;
}

export const BLOG_CATEGORIES = [
  "Commercial Properties",
  "Gurgaon Real Estates",
  "MNC's and Corporates",
  "Property Monetization",
  "Real Estate Investments",
  "Residential Properties",
] as const;

export const AMENITY_ICON_OPTIONS = [
  { icon: "pool", label: "Swimming Pool" },
  { icon: "fitness_center", label: "Gymnasium" },
  { icon: "shield", label: "Security" },
  { icon: "bolt", label: "Power Backup" },
  { icon: "water_drop", label: "Water Supply" },
  { icon: "videocam", label: "CCTV" },
  { icon: "local_parking", label: "Parking" },
  { icon: "elevator", label: "Lift / Elevator" },
  { icon: "villa", label: "Clubhouse" },
  { icon: "park", label: "Greens / Park" },
  { icon: "child_care", label: "Kids Play Area" },
  { icon: "sports_tennis", label: "Tennis / Sports" },
  { icon: "restaurant", label: "Food Court" },
  { icon: "local_fire_department", label: "Fire Safety" },
  { icon: "corporate_fare", label: "Grade-A Building" },
  { icon: "eco", label: "Green Building" },
  { icon: "wifi", label: "Fiber / Wi-Fi" },
  { icon: "train", label: "Metro Proximity" },
  { icon: "ac_unit", label: "Central HVAC" },
  { icon: "directions_car", label: "Valet Parking" },
  { icon: "call", label: "Intercom" },
  { icon: "workspace_premium", label: "Luxury" },
  { icon: "calendar_month", label: "Building Age" },
  { icon: "check_circle", label: "General Feature" },
] as const;

export const UNIT_ICON_OPTIONS = [
  { icon: "king_bed", label: "Bedroom / 3BHK" },
  { icon: "apartment", label: "Luxury 4BHK+" },
  { icon: "villa", label: "Penthouse / Villa" },
  { icon: "corporate_fare", label: "Office Suite" },
  { icon: "business", label: "Corporate Wing" },
  { icon: "domain", label: "Full Floor / HQ" },
] as const;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}
