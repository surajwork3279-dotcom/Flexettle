import rawPropertiesJson from "./properties.json";

export type AvailabilityMode = "rent" | "buy" | "managed";
export type PropertyCategory = "Residential" | "Commercial / Office";

export interface PropertyUnitConfig {
  icon: string;
  name: string;
  area: string;
  priceInr?: string;
  availabilityLabel: string;
}

export interface PropertyAmenity {
  icon: string;
  label: string;
}

export interface PropertyGalleryItem {
  src: string;
  alt: string;
}

export interface PropertyModePrices {
  rent?: number;
  buy?: number;
  managed?: number;
}

export interface PropertyItem {
  id: number;
  slug: string;
  name: string;
  type: PropertyCategory;
  availability: AvailabilityMode[];
  availabilityLabel: string;
  location: string;
  corridor: string;
  corridorSlug: string;
  startingPriceInr: string;
  priceDisplay: string;
  multiCurrency?: string;
  modePrices: PropertyModePrices;
  specs: string;
  layouts: string;
  areaRange: string;
  estateSummary: string;
  shortDescription: string;
  fullDescription: string[];
  alternatives: string[];
  mapLandmarkNote: string;
  mapQuery: string;
  mapEmbedUrl?: string;
  heroImage: PropertyGalleryItem;
  gallery: PropertyGalleryItem[];
  amenities: PropertyAmenity[];
  unitConfigs: PropertyUnitConfig[];
  featured?: boolean;
}

export interface ServiceItem {
  slug: string;
  title: string;
  shortTitle: string;
  category: "workspaces" | "housing" | "investments" | "expat";
  icon: string;
  summary: string;
  highlights: string[];
  headings: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
  bullets?: string[];
}

export interface CorridorItem {
  name: string;
  slug: string;
  count: number;
  featuredOnHome: boolean;
  description: string;
}

export interface BlogSummary {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  hasFullPost?: boolean;
}

export const SITE_INFO = {
  brandName: "FLEXETTLE",
  legalEntity: "Gangaur Realtech and Relocations Pvt Ltd",
  tagline: "Corporate Real Estate",
  founded: "2022",
  motto: "Settle + Scale with Flexibility",
  phoneDisplay: "+91 98995 57876",
  phoneHref: "tel:+919899557876",
  whatsappHref:
    "https://api.whatsapp.com/send?phone=919899557876&text=Hi+there%2C+I+want+to+know+about+your+services%21",
  email: "advisory@flexettle.com",
  corporateOffice:
    "1st Floor, Plot No 44, Sector 44, near HUDA City Centre, Gurugram, Haryana, India 122003",
  corporateOfficeFull:
    "1st Floor, Plot No 44, Sector 44, near HUDA City Centre, Gurugram, Haryana, India 122003",
  registeredOffice:
    "505, 5th Floor, Eros City Square, Sector 49, Rosewood City, Gurugram, Haryana, India 122018",
  registeredOfficeFull:
    "505, 5th Floor, Eros City Square, Sector 49, Rosewood City, Gurugram, Haryana, India 122018",
  socials: {
    linkedin: "https://www.linkedin.com/company/flexettle",
    facebook: "https://www.facebook.com/flexettle",
    instagram: "https://www.instagram.com/flexettle",
    twitter: "https://www.twitter.com/flexettle",
  },
};

export const CORRIDORS: CorridorItem[] = [
  {
    name: "Golf Course Road",
    slug: "golf-course-road",
    count: 6,
    featuredOnHome: true,
    description:
      "Gurugram's premier luxury residential and Grade-A corporate corridor connecting DLF Cyber City to Sector 54.",
  },
  {
    name: "MG Road",
    slug: "mg-road",
    count: 4,
    featuredOnHome: true,
    description:
      "Established corporate park and executive living corridor with direct Yellow Line Metro connectivity to South Delhi.",
  },
  {
    name: "Golf Course Extension",
    slug: "golf-course-extension",
    count: 3,
    featuredOnHome: true,
    description:
      "High-growth Grade-A commercial and modern residential belt across Sectors 58–65, favored by MNCs and Korean communities.",
  },
  {
    name: "HUDA City Centre",
    slug: "huda-city-centre",
    count: 2,
    featuredOnHome: true,
    description:
      "Central institutional and IT campus hub in Sectors 39 and 44 adjacent to Millennium City Centre Metro.",
  },
  {
    name: "Udyog Vihar",
    slug: "udyog-vihar",
    count: 1,
    featuredOnHome: true,
    description:
      "Strategic commercial and industrial business zone immediately bordering NH-48 and IGI Airport.",
  },
  {
    name: "Delhi Jaipur Highway 48",
    slug: "delhi-jaipur-highway-48",
    count: 1,
    featuredOnHome: true,
    description:
      "High-visibility expressway corridor linking Sector 32, Cyber City, and Manesar industrial zones.",
  },
  {
    name: "Sohna Road",
    slug: "sohna-road",
    count: 0,
    featuredOnHome: false,
    description:
      "Expanding IT, residential, and investment corridor with rapid access to Golf Course Extension and Southern Peripheral Road.",
  },
  {
    name: "Manesar",
    slug: "manesar",
    count: 0,
    featuredOnHome: false,
    description:
      "Major Japanese & Korean automotive and manufacturing cluster along NH-48 with industrial and institutional assets.",
  },
];

const FALLBACK_COMMERCIAL_AMENITIES: PropertyAmenity[] = [
  { icon: "corporate_fare", label: "Grade-A Building" },
  { icon: "bolt", label: "100% Power Backup" },
  { icon: "shield", label: "24/7 Security" },
  { icon: "videocam", label: "CCTV Surveillance" },
  { icon: "local_parking", label: "Dedicated Parking" },
  { icon: "elevator", label: "High-Speed Lifts" },
  { icon: "local_fire_department", label: "Fire Safety" },
  { icon: "water_drop", label: "24/7 Water Supply" },
];

type RawPropertyJson = {
  slug: string;
  name: string;
  url: string;
  category: string;
  availability: string[];
  address: string;
  mapEmbedUrl?: string;
  startingPrice: string;
  cardSpecs?: { bhk: string | null; area: string | null };
  units?: { tab: string; price: string; bhk: string | null; area: string | null }[];
  amenities?: string[];
  seo?: { title: string; description: string };
  images?: { file: string; relativePath: string; sourceUrl: string }[];
  descriptionFile?: string;
};

interface PropertyEnrichment {
  corridor: string;
  corridorSlug: string;
  priceDisplay: string;
  multiCurrency?: string;
  layouts: string;
  areaRange: string;
  estateSummary: string;
  shortDescription: string;
  mapLandmarkNote: string;
  featured?: boolean;
}

const PROPERTY_ENRICHMENT: Record<string, PropertyEnrichment> = {
  "dlf-park-place": {
    corridor: "Golf Course Road",
    corridorSlug: "golf-course-road",
    priceDisplay: "From ₹1,35,000 / mo",
    multiCurrency: "¥245,000 · ₩2,250,000 · $1,620 · د.إ5,950",
    layouts: "3BHK & 4BHK",
    areaRange: "1,900 – 2,700 sq. ft.",
    estateSummary: "6 Hectares · 1,000+ Units",
    shortDescription:
      "Sector 54, Golf Course Road · 3BHK & 4BHK · 1,900 – 2,700 sq. ft. Preferred by Japanese & Korean executive families for gated security and landscaped greens.",
    mapLandmarkNote: "Near Golf Course Road Rapid Metro · 12 min to DLF Cyber City",
    featured: true,
  },
  "dlf-cyber-city": {
    corridor: "Golf Course Road",
    corridorSlug: "golf-course-road",
    priceDisplay: "₹7,00,000 / mo",
    multiCurrency: "¥1,270,000 · ₩11,650,000 · $8,400 · د.إ30,850",
    layouts: "Warm Shell & Managed HQ",
    areaRange: "5,000 – 20,000+ sq. ft.",
    estateSummary: "Fortune 500 Corporate District",
    shortDescription: "DLF Phase 2 & 3, Golf Course Road · 5,000 sq. ft. Grade-A HQ",
    mapLandmarkNote: "Direct Cyber City Rapid Metro · 15 min to IGI Airport Terminal 3",
    featured: true,
  },
  "dlf-the-crest": {
    corridor: "Golf Course Road",
    corridorSlug: "golf-course-road",
    priceDisplay: "₹2,70,000 / mo",
    multiCurrency: "¥490,000 · ₩4,500,000 · $3,240 · د.إ11,900",
    layouts: "3BHK & 4BHK Luxury",
    areaRange: "2,700 – 4,000 sq. ft.",
    estateSummary: "6 Iconic Towers · DLF Phase 5",
    shortDescription: "Sector 54, Golf Course Road · 3BHK · 2,700 sq. ft.",
    mapLandmarkNote: "On Golf Course Road · 2 min to Sector 53-54 Rapid Metro",
    featured: true,
  },
  "unitech-global-business-park": {
    corridor: "MG Road",
    corridorSlug: "mg-road",
    priceDisplay: "₹3,50,000 / mo",
    multiCurrency: "¥635,000 · ₩5,820,000 · $4,200 · د.إ15,425",
    layouts: "Furnished & Managed Suites",
    areaRange: "3,500 – 13,000 sq. ft.",
    estateSummary: "4 Commercial Towers · MG Road",
    shortDescription: "Sector 26, MG Road, Gurugram · 3,500 sq. ft.",
    mapLandmarkNote: "Walkable to Guru Dronacharya Metro · 10 min to Cyber City",
    featured: true,
  },
  "unitech-cyber-park": {
    corridor: "HUDA City Centre",
    corridorSlug: "huda-city-centre",
    priceDisplay: "₹3,15,000 / mo",
    multiCurrency: "¥572,000 · ₩5,245,000 · $3,780 · د.إ13,880",
    layouts: "IT / ITES Office Suites",
    areaRange: "3,500 – 15,000 sq. ft.",
    estateSummary: "4-Tower IT SEZ Campus · Sector 39",
    shortDescription: "Sector 39, HUDA City Centre · 3,500 sq. ft. Grade-A IT Campus",
    mapLandmarkNote: "5 min from Millennium City Centre Metro · Direct NH-48 access",
  },
  "galaxy-magnum-global-park": {
    corridor: "Golf Course Extension",
    corridorSlug: "golf-course-extension",
    priceDisplay: "₹3,00,000 / mo",
    multiCurrency: "¥545,000 · ₩4,995,000 · $3,600 · د.إ13,220",
    layouts: "Grade-A Commercial Floor Plates",
    areaRange: "2,700 – 10,800 sq. ft.",
    estateSummary: "LEED-Grade Commercial Hub · Sector 58",
    shortDescription: "Sector 58, Golf Course Extension · 2,700 sq. ft.",
    mapLandmarkNote: "5 min from Sector 55-56 Rapid Metro · Golf Course Extension Road",
  },
  "emaar-palm-springs-plaza": {
    corridor: "Golf Course Road",
    corridorSlug: "golf-course-road",
    priceDisplay: "₹1,50,000 / mo",
    multiCurrency: "¥272,000 · ₩2,500,000 · $1,800 · د.إ6,610",
    layouts: "Boutique Executive Offices",
    areaRange: "1,200 – 6,500 sq. ft.",
    estateSummary: "Signature Golf Course Road Address",
    shortDescription: "Sector 54, Golf Course Road · 1,200 sq. ft.",
    mapLandmarkNote: "Adjacent to Sector 53-54 Rapid Metro · Golf Course Road",
  },
  "galaxy-magnum-tower-gurgaon": {
    corridor: "Golf Course Extension",
    corridorSlug: "golf-course-extension",
    priceDisplay: "₹1,20,000 / mo",
    multiCurrency: "¥218,000 · ₩1,998,000 · $1,440 · د.إ5,290",
    layouts: "Furnished & Warm Shell Offices",
    areaRange: "1,500 – 6,000 sq. ft.",
    estateSummary: "Grade-A Office Tower · Sector 58",
    shortDescription: "Sector 58, Golf Course Extension · 1,500 sq. ft.",
    mapLandmarkNote: "On Golf Course Extension Road · 6 min to Sector 55-56 Rapid Metro",
  },
  "emaar-digital-greens": {
    corridor: "Golf Course Extension",
    corridorSlug: "golf-course-extension",
    priceDisplay: "₹1,50,000 / mo",
    multiCurrency: "¥272,000 · ₩2,500,000 · $1,800 · د.إ6,610",
    layouts: "LEED-Certified Office Suites",
    areaRange: "1,500 – 6,000 sq. ft.",
    estateSummary: "Twin-Tower Green Commercial Campus",
    shortDescription: "Sector 61, Golf Course Extension · 1,500 sq. ft.",
    mapLandmarkNote: "Sector 61 Golf Course Extension · 8 min to Rapid Metro",
  },
  "udyog-vihar-gurgaon": {
    corridor: "Udyog Vihar",
    corridorSlug: "udyog-vihar",
    priceDisplay: "Price on Request",
    layouts: "Standalone Buildings & Managed Suites",
    areaRange: "700 – 45,000 sq. ft.",
    estateSummary: "Phases I–V Industrial & Corporate Zone",
    shortDescription: "Udyog Vihar, Delhi Jaipur Highway · Independent Commercial Buildings",
    mapLandmarkNote: "Direct NH-48 frontage · 12 min to IGI Airport",
  },
  "sector-32-gurgaon": {
    corridor: "Delhi Jaipur Highway 48",
    corridorSlug: "delhi-jaipur-highway-48",
    priceDisplay: "Price on Request",
    layouts: "Institutional Plots & Full Floors",
    areaRange: "4,000 – 40,000 sq. ft.",
    estateSummary: "Prime Institutional Zone · NH-48",
    shortDescription: "Sector 32, Delhi Jaipur Highway · Institutional & Corporate Buildings",
    mapLandmarkNote: "Adjacent to NH-48 · 8 min to Millennium City Centre Metro",
  },
  "sector-44-gurgaon": {
    corridor: "HUDA City Centre",
    corridorSlug: "huda-city-centre",
    priceDisplay: "Price on Request",
    layouts: "Standalone HQ & Managed Floors",
    areaRange: "3,500 – 50,000 sq. ft.",
    estateSummary: "Central Institutional Hub · Near Metro",
    shortDescription: "Sector 44, HUDA City Centre · Standalone Institutional & Managed Offices",
    mapLandmarkNote: "Walkable to Millennium City Centre Metro · Plot 44 Precinct",
  },
  "suncity-platinum-towers": {
    corridor: "MG Road",
    corridorSlug: "mg-road",
    priceDisplay: "₹2,00,000 / mo",
    multiCurrency: "¥363,000 · ₩3,330,000 · $2,400 · د.إ8,815",
    layouts: "3BHK & 4BHK Residences",
    areaRange: "2,700 – 4,100 sq. ft.",
    estateSummary: "MG Road Luxury Gated Enclave",
    shortDescription: "Sector 28, MG Road · 3BHK · 2,700 sq. ft. Preferred Expat Residence",
    mapLandmarkNote: "5 min to IFFCO Chowk Metro · 10 min to DLF Cyber City",
  },
  "dlf-magnolias": {
    corridor: "Golf Course Road",
    corridorSlug: "golf-course-road",
    priceDisplay: "₹7,00,000 / mo",
    multiCurrency: "¥1,270,000 · ₩11,650,000 · $8,400 · د.إ30,850",
    layouts: "4BHK & 5BHK Ultra-Luxury",
    areaRange: "6,400 – 11,000 sq. ft.",
    estateSummary: "DLF Golf & Country Club Frontage",
    shortDescription: "Sector 42, Golf Course Road · 4BHK · 6,400 sq. ft. Ultra-Luxury Golf Views",
    mapLandmarkNote: "Overlooking DLF Golf Links · 8 min to DLF Cyber City",
  },
  "dlf-aralias": {
    corridor: "Golf Course Road",
    corridorSlug: "golf-course-road",
    priceDisplay: "₹5,50,000 / mo",
    multiCurrency: "¥998,000 · ₩9,160,000 · $6,600 · د.إ24,240",
    layouts: "4BHK & 5BHK Ultra-Luxury",
    areaRange: "5,800 – 10,000 sq. ft.",
    estateSummary: "Iconic Golf-Facing Gated Estate",
    shortDescription: "Sector 42, Golf Course Road · 4BHK · 5,800 sq. ft.",
    mapLandmarkNote: "DLF Golf Course Road Sector 42 · Rapid Metro access",
  },
  "dlf-corporate-park": {
    corridor: "MG Road",
    corridorSlug: "mg-road",
    priceDisplay: "₹3,00,000 / mo",
    multiCurrency: "¥545,000 · ₩4,995,000 · $3,600 · د.إ13,220",
    layouts: "Ready-to-Move Corporate Suites",
    areaRange: "3,000 – 12,000 sq. ft.",
    estateSummary: "MG Road Institutional Office Park",
    shortDescription: "Sector 24, MG Road · 3,000 sq. ft. Ready-to-Move Corporate Suites",
    mapLandmarkNote: "At Guru Dronacharya Metro · 5 min to DLF Cyber City",
  },
  "dhoot-time-tower": {
    corridor: "MG Road",
    corridorSlug: "mg-road",
    priceDisplay: "₹2,25,000 / mo",
    multiCurrency: "¥408,000 · ₩3,745,000 · $2,700 · د.إ9,915",
    layouts: "Modern MG Road Office Suites",
    areaRange: "1,500 – 6,000 sq. ft.",
    estateSummary: "Landmark MG Road Commercial Tower",
    shortDescription: "Sector 28, MG Road · 1,500 sq. ft.",
    mapLandmarkNote: "Walkable to MG Road Metro Station · Central MG Road",
  },
};

function normalizeAmenities(raw: string[] | undefined): PropertyAmenity[] {
  if (!raw || raw.length === 0) return FALLBACK_COMMERCIAL_AMENITIES;

  const cleaned: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const cur = raw[i].trim();
    const next = raw[i + 1]?.trim();

    if (cur === "CCTV" && next === "Surveillance") {
      cleaned.push("CCTV Surveillance");
      i++;
      continue;
    }
    if (cur === "Building Power" && next === "Backup") {
      cleaned.push("Power Backup");
      i++;
      continue;
    }
    if (cur === "Grade A") {
      cleaned.push("Grade-A Building");
      continue;
    }
    if (cur === "Gymnesium") {
      cleaned.push("Gymnasium");
      continue;
    }
    if (cur === "Security Personal") {
      cleaned.push("24/7 Security");
      continue;
    }
    if (cur === "Childrens Play Area") {
      cleaned.push("Kids Play Area");
      continue;
    }
    if (cur === "24*7 Water" || cur === "Water") {
      cleaned.push("24/7 Water Supply");
      continue;
    }
    if (cur === "Power Backup 24*7") {
      cleaned.push("24/7 Power Backup");
      continue;
    }
    cleaned.push(cur.replace("–", "-"));
  }

  const seen = new Set<string>();
  return cleaned
    .filter((label) => {
      const k = label.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .map((label) => ({
      icon: mapAmenityIcon(label),
      label,
    }));
}

function mapAmenityIcon(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes("pool")) return "pool";
  if (lower.includes("gym")) return "fitness_center";
  if (lower.includes("play") || lower.includes("kids")) return "child_care";
  if (lower.includes("club")) return "villa";
  if (lower.includes("indoor") || lower.includes("game")) return "sports_esports";
  if (lower.includes("power") || lower.includes("backup")) return "bolt";
  if (lower.includes("water")) return "water_drop";
  if (lower.includes("cctv") || lower.includes("surveillance")) return "videocam";
  if (lower.includes("security") || lower.includes("safety")) return "shield";
  if (lower.includes("fire")) return "local_fire_department";
  if (lower.includes("intercom")) return "call";
  if (lower.includes("lift")) return "elevator";
  if (lower.includes("valet")) return "directions_car";
  if (lower.includes("parking")) return "local_parking";
  if (lower.includes("food")) return "restaurant";
  if (lower.includes("green") || lower.includes("environment")) return "eco";
  if (lower.includes("age")) return "calendar_month";
  if (lower.includes("efficiency")) return "space_dashboard";
  if (lower.includes("uber") || lower.includes("luxury")) return "workspace_premium";
  if (lower.includes("grade")) return "corporate_fare";
  return "check_circle";
}

function normalizeUnits(
  rawUnits: RawPropertyJson["units"],
  category: PropertyCategory,
  availabilityLabel: string
): PropertyUnitConfig[] {
  const isResidential = category === "Residential";

  if (!rawUnits || rawUnits.length === 0) {
    return [
      {
        icon: "corporate_fare",
        name: "Turnkey Corporate Floor",
        area: "4,000+ sq. ft.",
        availabilityLabel,
      },
      {
        icon: "business",
        name: "Multi-Floor Office Wing",
        area: "12,000+ sq. ft.",
        availabilityLabel,
      },
      {
        icon: "domain",
        name: "Standalone HQ Building",
        area: "30,000+ sq. ft.",
        availabilityLabel,
      },
    ];
  }

  // Deduplicate by (bhk + normalized numeric area) keeping the lowest monthly price
  const map = new Map<string, PropertyUnitConfig>();
  for (const u of rawUnits) {
    if (!u.area) continue;
    // Skip clearly malformed scraped strings like "₹1,30,000 Crore"
    if (u.price && u.price.toLowerCase().includes("crore")) continue;

    const areaMatch = u.area.replace(/,/g, "").match(/\d+/);
    const areaNum = areaMatch ? Number(areaMatch[0]) : 0;
    const formattedArea = areaNum
      ? `${areaNum.toLocaleString("en-IN")} sq. ft.`
      : u.area;

    const bhkClean = u.bhk ? u.bhk.replace(/\s+/g, "").toUpperCase() : null;
    const key = `${bhkClean || "OFFICE"}-${areaNum || formattedArea}`;

    if (!map.has(key)) {
      const name = isResidential
        ? bhkClean
          ? `${bhkClean} Residence`
          : "Executive Residence"
        : bhkClean
          ? `${u.bhk} Managed Suite`
          : areaNum >= 10000
            ? "Enterprise Floor Plate"
            : areaNum >= 5000
              ? "Corporate Office Wing"
              : "Grade-A Office Suite";

      const icon = isResidential
        ? bhkClean?.startsWith("4") || bhkClean?.startsWith("5")
          ? "apartment"
          : "king_bed"
        : areaNum >= 10000
          ? "domain"
          : areaNum >= 5000
            ? "business"
            : "corporate_fare";

      map.set(key, {
        icon,
        name,
        area: formattedArea,
        priceInr: u.price,
        availabilityLabel,
      });
    }
  }

  return Array.from(map.values()).slice(0, 6);
}

function parseInrAmount(priceStr?: string | null): number | null {
  if (!priceStr) return null;
  if (priceStr.toLowerCase().includes("crore")) return null;
  const digits = priceStr.replace(/[^0-9]/g, "");
  if (!digits) return null;
  const num = Number(digits);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function extractModePrices(
  raw: RawPropertyJson,
  availability: AvailabilityMode[]
): PropertyModePrices {
  const units = raw.units ?? [];
  const monthlyBySmallestArea: number[] = [];
  const salePrices: number[] = [];

  // Find smallest numeric area among valid units
  const areas = units
    .map((u) => {
      const m = u.area?.replace(/,/g, "").match(/\d+/);
      return m ? Number(m[0]) : null;
    })
    .filter((n): n is number => n !== null && n > 0);
  const minArea = areas.length > 0 ? Math.min(...areas) : null;

  for (const u of units) {
    const amount = parseInrAmount(u.price);
    if (!amount) continue;
    if (amount >= 10_000_000) {
      salePrices.push(amount);
    } else {
      const m = u.area?.replace(/,/g, "").match(/\d+/);
      const areaNum = m ? Number(m[0]) : null;
      if (minArea === null || areaNum === minArea) {
        monthlyBySmallestArea.push(amount);
      }
    }
  }

  const fallbackStart = parseInrAmount(raw.startingPrice);
  const rent =
    monthlyBySmallestArea.length > 0
      ? Math.min(...monthlyBySmallestArea)
      : fallbackStart ?? undefined;

  const buy =
    availability.includes("buy") && salePrices.length > 0
      ? Math.min(...salePrices)
      : undefined;

  const managed =
    availability.includes("managed") && monthlyBySmallestArea.length > 0
      ? Math.max(...monthlyBySmallestArea)
      : availability.includes("managed") && fallbackStart
        ? fallbackStart
        : undefined;

  return { rent, buy, managed };
}

export const PROPERTIES: PropertyItem[] = (rawPropertiesJson as RawPropertyJson[]).map(
  (raw, idx) => {
    const enrichment = PROPERTY_ENRICHMENT[raw.slug] ?? {
      corridor: "Gurugram",
      corridorSlug: "golf-course-road",
      priceDisplay:
        raw.startingPrice === "On Request"
          ? "Price on Request"
          : `${raw.startingPrice} / mo`,
      layouts: raw.category === "Residential" ? "3BHK & 4BHK" : "Grade-A Suites",
      areaRange: raw.cardSpecs?.area || "Custom Floor Plates",
      estateSummary: "Verified Gurugram Asset",
      shortDescription: raw.address,
      mapLandmarkNote: raw.address,
    };

    const availability = raw.availability.map(
      (a) => a.toLowerCase() as AvailabilityMode
    );
    const availabilityLabel = raw.availability.join(" · ");
    const category: PropertyCategory =
      raw.category === "Residential" ? "Residential" : "Commercial / Office";

    const gallery: PropertyGalleryItem[] = (raw.images ?? []).map((img, i) => {
      const rawFileName = img.file.split("/").pop() || `0${i + 1}.webp`;
      const webpFileName = rawFileName.replace(/\.(jpe?g|png)$/i, ".webp");
      return {
        src: `/images/properties/${raw.slug}/${webpFileName}`,
        alt: `${raw.name.replace(/\bGurgaon\b/g, "Gurugram")} — Photo ${i + 1} (${raw.address.replace(/\bGurgaon\b/g, "Gurugram")})`,
      };
    });

    const fallbackHero: PropertyGalleryItem = {
      src: "/images/hero-cyber-city.webp",
      alt: `${raw.name.replace(/\bGurgaon\b/g, "Gurugram")} — ${raw.address.replace(/\bGurgaon\b/g, "Gurugram")}`,
    };

    const specsParts = [raw.cardSpecs?.bhk, raw.cardSpecs?.area].filter(Boolean);
    const specs =
      specsParts.length > 0
        ? specsParts.join(" · ")
        : enrichment.layouts;

    const displayName = raw.name.replace(/\bGurgaon\b/g, "Gurugram");
    const displayAddress = raw.address.replace(/\bGurgaon\b/g, "Gurugram");

    return {
      id: idx + 1,
      slug: raw.slug,
      name: displayName,
      type: category,
      availability,
      availabilityLabel,
      location: displayAddress,
      corridor: enrichment.corridor,
      corridorSlug: enrichment.corridorSlug,
      startingPriceInr: raw.startingPrice,
      priceDisplay: enrichment.priceDisplay,
      multiCurrency: enrichment.multiCurrency,
      modePrices: extractModePrices(raw, availability),
      specs,
      layouts: enrichment.layouts,
      areaRange: enrichment.areaRange,
      estateSummary: enrichment.estateSummary,
      shortDescription: enrichment.shortDescription,
      fullDescription: [raw.seo?.description || enrichment.shortDescription],
      alternatives: [],
      mapLandmarkNote: enrichment.mapLandmarkNote,
      mapQuery: encodeURIComponent(`${raw.name}, ${raw.address}`),
      mapEmbedUrl: raw.mapEmbedUrl,
      heroImage: gallery[0] ?? fallbackHero,
      gallery: gallery.length > 0 ? gallery : [fallbackHero],
      amenities: normalizeAmenities(raw.amenities),
      unitConfigs: normalizeUnits(raw.units, category, availabilityLabel),
      featured: enrichment.featured,
    };
  }
);

export const ALL_13_SERVICES: ServiceItem[] = [
  {
    slug: "property-agent-for-japanese",
    title: "Property Agent for Japanese",
    shortTitle: "Property Agent for Japanese",
    category: "expat",
    icon: "public",
    summary:
      "Dedicated institutional-grade commercial and residential real estate advisory for Japanese MNCs, SMEs, and expatriates across Gurugram and Delhi NCR.",
    highlights: [
      "Office for Japanese Companies & Business Centres",
      "Apartments & Serviced Homes for Japanese Expats",
      "Agents for Japanese Nationals (Compliance & Onboarding)",
      "Japanese Community Housing near Golf Course Road",
    ],
    headings: [
      "Premier Real Estate Solutions for the Japanese Corporate, Expatriate & Business Community",
      "Our Core Real Estate Services for Japanese Corporates & Expatriates in Gurugram",
      "Premium Housing: Residence, Serviced Apartments & Long-Stay Solutions",
    ],
  },
  {
    slug: "property-agent-for-koreans",
    title: "Property Agent for Koreans",
    shortTitle: "Property Agent for Koreans",
    category: "expat",
    icon: "language",
    summary:
      "Elite commercial workspaces and executive residential advisory for Korean enterprises, startups, and expatriate families in Gurugram & Delhi NCR.",
    highlights: [
      "Korean Business Centre & High-Tech Workspaces",
      "Apartments & Serviced Stays for Korean Expats",
      "Korean Community Housing near KoreaTown @ Foyer",
      "Airtight Expat Contracts & Swift FRRO Assistance",
    ],
    headings: [
      "Elite Real Estate Solutions for the Korean Corporate, Expatriate & Business Community",
      "Strategic Commercial Real Estate Solutions: Business Centre & Offices",
      "Premium Residence, Serviced Apartments & Long-Stay Portfolios",
    ],
  },
  {
    slug: "corporate-office-leasing-workspace-advisory",
    title: "Corporate Office Leasing & Workspace Advisory",
    shortTitle: "Corporate Office Leasing",
    category: "workspaces",
    icon: "corporate_fare",
    summary:
      "Find Grade-A offices, furnished corporate floors, and warm-shell headquarters across Cyber City, Golf Course Road, MG Road, and Sector 44 with conflict-free representation.",
    highlights: [
      "Grade-A Conventional & Furnished Office Leases",
      "Strategic Corridor Snapshot & Rental Benchmarking",
      "Lease Negotiation, Lock-in & CAM Optimization",
      "Compliance Checks & Turnkey Handover",
    ],
    headings: [
      "Why Enterprise Expansion Demands a Specialized Commercial Real Estate Partner",
      "The Flexettle Framework: Built for Enterprise Growth",
      "Comprehensive Portfolio: Office Space Leasing Gurugram & NCR",
      "4 Golden Rules for Choosing an Office Space on Lease in Gurugram",
      "Strategic Corridor Snapshot & Indicative Commercial Rentals",
    ],
  },
  {
    slug: "corporate-apartment-leasing-housing-advisory",
    title: "Corporate Apartment Leasing & Housing Advisory",
    shortTitle: "Corporate Apartment Leasing",
    category: "housing",
    icon: "apartment",
    summary:
      "Furnished apartments, executive residences, and company-leased homes for incoming leadership and multinational workforces across Gurugram's gated communities.",
    highlights: [
      "Highrise Executive Apartments & Villas",
      "Company-Leased & Fully Furnished Homes",
      "Utility Connections, Wi-Fi & Ongoing Maintenance",
      "Rapid Expat Move-In Coordination",
    ],
    headings: [
      "Why Enterprise Mobility Demands a Specialized Housing Partner",
      "The Flexettle Framework: Built for Workforce Mobility",
      "Our Comprehensive Portfolio: Corporate Housing & Residential Leasing",
      "4 Rules for Securing Corporate Housing in Gurugram",
      "Strategic Residential Corridor Snapshot & Indicative Rentals",
    ],
  },
  {
    slug: "serviced-apartments-guesthouse",
    title: "Serviced Apartments & Guesthouse",
    shortTitle: "Serviced Apartments & Guesthouse",
    category: "housing",
    icon: "hotel",
    summary:
      "Fully furnished, GST-billed corporate stays on Golf Course Road and near Cyber City starting from ₹1 lakh/month—combining hotel hospitality with residential privacy.",
    highlights: [
      "GST-Billed Serviced Apartments & Executive Guesthouses",
      "2/3 Room Hall Kitchen, 1 Room Sets & Studios",
      "Housekeeping, Concierge & High-Speed Connectivity",
      "Flexible Short-Term & Long-Stay Corporate Tenures",
    ],
    headings: [
      "Just Come, Settle & Thrive: Why Modern Enterprises Pivot from Hotels",
      "What Is a Serviced Apartment vs. Guest House at Gurugram?",
      "Location Strategy: Prime Residences Near Gurugram's Corporate Hubs",
      "What Flexettle Handles: Turnkey Hospitality Built for Speed",
    ],
  },
  {
    slug: "managed-offices-coworking",
    title: "Managed Offices & Coworking",
    shortTitle: "Managed Offices & Coworking",
    category: "workspaces",
    icon: "workspaces",
    summary:
      "Grade-A plug-and-play managed offices and coworking seats from ₹5,500/seat across MG Road, Cyber City, and Sohna Road with Zero CapEx and single-invoice simplicity.",
    highlights: [
      "Turnkey Branded Managed Office Floors (Zero CapEx)",
      "Coworking, Fixed Private Cabins & Flexible Seats",
      "Move-In Ready Within Weeks with Dedicated IT Setup",
      "Consolidated Single Monthly OpEx Invoicing",
    ],
    headings: [
      "Grade-A Offices, Zero CapEx: Managed Offices, Coworking & Flex Space",
      "Managed Office vs. Coworking vs. Traditional Lease at Gurugram",
      "Prime Gurugram Micro-Markets We Operate In",
      "The Flexettle Advantage for Enterprises",
    ],
  },
  {
    slug: "real-estate-investments-monetization",
    title: "Real Estate Investments & Monetization",
    shortTitle: "Investments & Monetization",
    category: "investments",
    icon: "trending_up",
    summary:
      "Institutional real estate investment advisory and asset monetization unlocking higher rental yields and capital growth from vacant or underperforming NCR properties.",
    highlights: [
      "Proprietary Velocity Framework & Portfolio Advisory",
      "Commercial Office & Upcoming Project Acquisitions",
      "Idle Space Monetization into High-Yield Flex Assets",
      "Transform → Manage → Market Risk-Sharing Models",
    ],
    headings: [
      "Our Proprietary Velocity Framework & End-to-End Portfolio Management",
      "Our Wealth Management & Asset Monetization Services",
      "Why Choose Flexettle for Real Estate Investment in Gurugram?",
    ],
  },
  {
    slug: "property-management-services",
    title: "Property Management Services",
    shortTitle: "Property Management",
    category: "investments",
    icon: "manage_accounts",
    summary:
      "End-to-end tenancy management, rent collection, preventive maintenance, utility billing, and legal compliance tailored for corporate landlords, NRIs, and absentee owners.",
    highlights: [
      "Verified Tenant Sourcing & Tenancy Management",
      "Maintenance, Repairs & Hard/Soft Facility Services",
      "Utility Bills & Periodic Inspection Reporting",
      "Lease Registration & Legal Advisory for NRIs",
    ],
    headings: [
      "Property Management Services in Gurugram: What We Handle",
      "Tenant Management Company & Services in Gurugram",
      "Rental Property Management for NRI & Absentee Owners",
    ],
  },
  {
    slug: "furniture-appliances-renting",
    title: "Furniture & Appliances Renting",
    shortTitle: "Furniture & Appliances Renting",
    category: "housing",
    icon: "chair",
    summary:
      "Flexible furniture and appliance rental packages for executive residences, corporate stays, and offices with rapid delivery, setup, and full maintenance included.",
    highlights: [
      "Living Room Sofa & Dining Sets",
      "Double Beds, Mattresses & Wardrobe Packages",
      "Kitchen Appliances, Crockery & Cutlery",
      "Home & Corporate Electric Appliance Rentals",
    ],
    headings: [
      "Why Rent Furniture and Appliances Instead of Buying in Gurugram",
      "Fully Furnished Rental Packages for Homes & Corporate Stays",
      "Corporate Furniture Rental Solutions in Gurugram",
    ],
  },
  {
    slug: "interior-construction-services",
    title: "Interior Construction Services",
    shortTitle: "Interior Construction",
    category: "workspaces",
    icon: "architecture",
    summary:
      "Turnkey interior design consultancy and fit-out execution for Grade-A corporate workspaces and luxury residences with transparent BOQs and on-time delivery.",
    highlights: [
      "Designing Consultancy & Architectural Space Planning",
      "Turnkey Corporate Office Fit-Outs & Branding",
      "Luxury 2BHK, 3BHK & Villa Home Interiors",
      "End-to-End Construction & Site Supervision",
    ],
    headings: [
      "Fit-Out vs. Design, and Why the Difference Matters",
      "What a Turnkey Office Interior Fit-Out in Gurugram Covers",
      "Choosing an Interior Design Consultancy vs. Direct Contractor",
    ],
  },
  {
    slug: "invest-in-land-gurgaon-best-plots-to-invest-gurgaon",
    title: "Invest in Land Gurugram | Best Plots to Invest Gurugram",
    shortTitle: "Plots & Land Advisory",
    category: "investments",
    icon: "landscape",
    summary:
      "Verified residential, commercial, and institutional land plots across Gurugram and Sohna Road backed by clear title due diligence and transparent valuation advice.",
    highlights: [
      "Verified Residential Plots & Builder Floor Plots",
      "Commercial & Institutional Land Parcels",
      "Title Verification, Zoning & Regulatory Checks",
      "Buy & Sell Land Advisory Across Gurugram",
    ],
    headings: [
      "Invest in Land Gurugram: Verified Plots with Flexettle",
      "Best Land to Invest Gurugram: Top Areas to Consider",
      "What to Check Before You Buy a Plot in Gurugram",
    ],
  },
  {
    slug: "pre-leased-properties",
    title: "Pre Leased Properties",
    shortTitle: "Pre-Leased Properties",
    category: "investments",
    icon: "verified",
    summary:
      "High-yield pre-leased offices, retail shops, and bank premises in Gurugram featuring vetted corporate tenants, long lock-in tenures, and immediate Day-1 cash flow.",
    highlights: [
      "Pre-Leased Grade-A Offices & Retail Shops",
      "Pre-Leased Bank Branches & Institutional Assets",
      "Lease Rental Discounting (LRD) & Yield Analysis",
      "Lock-In Verification & Asset Guardrails",
    ],
    headings: [
      "Why Choose Pre-Leased Real Estate in Gurugram?",
      "Pre-Leased Properties Investment vs. Vacant Properties",
      "Investment Guardrails & The Flexettle Edge",
    ],
  },
  {
    slug: "farms-resorts-buy-sell",
    title: "Farms & Resorts Buy Sell",
    shortTitle: "Farms & Resorts",
    category: "investments",
    icon: "villa",
    summary:
      "Curated farmhouses and hospitality resort investments across Sohna, Manesar, and Pataudi Road with clear legal vetting and long-term appreciation guidance.",
    highlights: [
      "Curated Luxury Farms near Sohna, Manesar & Pataudi Road",
      "Hospitality & Resort Land Acquisitions",
      "Title, Approach Road & Land-Use Verification",
      "Dedicated Buy/Sell Advisory for Private Investors",
    ],
    headings: [
      "Why Invest in Farms Near Gurugram?",
      "Where Are the Best Farms & Resorts Near Gurugram?",
      "What to Check Before You Buy a Farm Near Gurugram",
    ],
  },
];

export const JAPANESE_DESK_CONTENT = {
  badge: "Japan Desk · 日系企業・駐在員向け",
  title: "Property Agent for Japanese",
  headline:
    "Premier Real Estate Solutions for the Japanese Corporate, Expatriate & Business Community",
  taglineJp: "柔軟性を備えた拠点開設と事業拡大 (Settle + Scale with Flexibility)",
  introEn:
    "Welcome to Flexettle, your dedicated partner for institutional-grade commercial and residential real estate solutions for the Japanese Corporate, Expatriate & Business Community. Working closely with Japanese companies based in Delhi NCR, Japanese expatriates relocating for employment, and visiting Japanese business leaders, we bridge cultural and operational gaps with curated spaces adhering strictly to global hospitality and corporate standards.",
  greetingJp: [
    "こんにちは。この度は当社のページをご覧いただき、ご紹介させていただきまして誠にありがとうございます。日本語が話せないのでご迷惑をおかけして申し訳ありませんが、最善を尽くします。千マイルの旅も一歩から始まります。私たちは2022年、「FLEXETTLE：ホスピタリティと不動産のパートナー」を設立しました。FLEXETTLEとは「柔軟性」と「落ち着く」を組み合わせた造語で、まさに私たちのブランドのスピリットを表しています。これは、私たちが手掛けるすべての商業用不動産賃貸、エグゼクティブの転居支援、および投資ポートフォリオ運営の指針となっている「柔軟性を備えた拠点開設と事業拡大（Settle + Scale with Flexibility）」という精神を、完璧に体現するものです。",
    "当社は、デリーNCR地域において、日系企業、駐在員、およびビジネスチャンスの開拓のためにインドを訪れるビジネスプロフェッショナルの皆様に、不動産関連サービスを提供しています。私たちの専門は、企業向け住宅・オフィスリース、不動産投資・収益化、物件管理サービス、家具・家電レンタル、内装工事サービスなど、多岐にわたります。グルガオンを拠点に、日本の文化やビジネス倫理を大切にしながら、最高品質の不動産サービスをお届けします。",
  ],
  whyChoose: [
    {
      title: "Cultural Alignment",
      description:
        "We understand Japanese corporate etiquette, safety benchmarks, and daily lifestyle preferences.",
    },
    {
      title: "End-to-End Service",
      description:
        "Handling everything seamlessly from property scouting and compliance checks to lease registration.",
    },
    {
      title: "Premium Portfolio",
      description:
        "Verified access to top-tier Grade-A commercial towers and gated executive residences across Gurugram.",
    },
  ],
  commercialServices: [
    {
      title: "Japanese Business Centre Gurugram",
      description:
        "Access premium, fully serviced plug-and-play offices designed to meet Japanese corporate standards—featuring high-speed internet, Japanese-style meeting rooms, bilingual reception, and administrative support.",
    },
    {
      title: "Office Agents for Japanese Companies Gurugram",
      description:
        "Custom commercial space sourcing with specialized agents who manage corporate compliance, zoning audits, strict timelines, and precise workspace fit-out configurations.",
    },
  ],
  housingServices: [
    {
      title: "Japanese Residence in Gurugram",
      description:
        "Serene gated residential apartments and villas featuring modern amenities, 100% power backup, multi-functional bidets, deep bathtubs, water/air purifiers, and 24/7 security.",
    },
    {
      title: "Serviced Apartment for Japanese in Gurugram",
      description:
        "Move-in-ready long-stay homes close to commercial hubs, Japanese restaurants, international schools, and healthcare facilities.",
    },
    {
      title: "Property Agents for Japanese in Gurugram",
      description:
        "Navigate the local leasing landscape with trusted advisors ensuring transparent documentation, smooth onboarding, and ongoing landlord coordination.",
    },
  ],
  bilingualScope: [
    "Corporate Housing and Office Leasing (企業住宅とオフィス賃貸)",
    "Serviced Apartments and Guesthouses (サービスアパートメントとゲストハウス)",
    "Managed Offices and Coworking (マネージドオフィスとコワーキング)",
    "Real Estate Investments and Property Monetization (不動産投資と資産収益化)",
    "Property Management Services (不動産管理サービス)",
    "Furniture & Appliances on Rent (家具・家電レンタル)",
    "Interior Construction Services (内装工事サービス)",
  ],
  mission:
    "Our mission is to learn and serve more Japanese companies and community members with unwavering professionalism and Japanese business ethics—supporting freelancers, startups, SMEs, large corporates, and Japanese MNCs across Delhi NCR.",
  officeHubs: [
    { name: "DLF Cyber City", slug: "dlf-cyber-city" },
    { name: "DLF Corporate Park", slug: "dlf-corporate-park" },
    { name: "Unitech Global Business Park", slug: "unitech-global-business-park" },
    { name: "Dhoot Time Tower", slug: "dhoot-time-tower" },
    { name: "Unitech Cyber Park", slug: "unitech-cyber-park" },
  ],
  livingHubs: [
    { name: "DLF Magnolias", slug: "dlf-magnolias" },
    { name: "DLF Aralias", slug: "dlf-aralias" },
    { name: "DLF The Crest", slug: "dlf-the-crest" },
    { name: "Suncity Platinum Towers", slug: "suncity-platinum-towers" },
    { name: "DLF Park Place", slug: "dlf-park-place" },
  ],
  faqs: [
    {
      question:
        "1. Why should our company choose a specialized Property Agent for Japanese Nationals in Gurugram?",
      answer:
        "Navigating the Indian real estate market requires an understanding of specific corporate standards, safety expectations, and cultural preferences. As dedicated Property Agents for Japanese Nationals in Gurugram, we handle complex lease compliance, ensure properties meet high-quality Japanese living standards, and bridge communication between Japanese tenants and Indian landlords seamlessly.",
    },
    {
      question:
        "2. What features are available at a Japanese Business Centre in Gurugram?",
      answer:
        "A premium Japanese Business Centre in Gurugram offers plug-and-play office solutions tailored to international corporate requirements—including dedicated high-speed internet, 100% power backup, 24/7 security, bilingual reception and administrative support, Japanese-style meeting rooms, comfortable business lounges, and complimentary green tea.",
    },
    {
      question:
        "3. How do Office Agents for Japanese Companies Gurugram assist with commercial setups?",
      answer:
        "Specialized Office Agents for Japanese Companies in Gurugram manage the entire commercial lifecycle from start to finish: rigorous compliance checks for commercial zoning and licensing, lease negotiations aligned with Japanese corporate legal frameworks, fit-out supervision meeting Japanese safety standards, and strategic mapping near major industrial hubs and expressways.",
    },
    {
      question:
        "4. Which residential areas are considered the best Japanese Residence Gurugram options?",
      answer:
        "The most preferred Japanese Residence locations are along Golf Course Road, Golf Course Extension Road, and Sohna Road—offering 24/7 gated surveillance, immediate proximity to Japanese restaurants, supermarkets, and golf courses, uninterrupted power, clean water supply systems, and responsive maintenance teams.",
    },
    {
      question:
        "5. What makes Housing for Japanese Expats Gurugram distinct from standard leasing?",
      answer:
        "Premium Housing for Japanese Expats prioritizes essential structural and lifestyle features including multi-functional bidets, deep bathtubs in master bathrooms, advanced water purification systems for cooking and drinking water, and high-efficiency air purification units for optimal indoor air quality.",
    },
    {
      question:
        "6. What are the benefits of choosing Japanese Community Housing Gurugram?",
      answer:
        "Japanese Community Housing helps expatriate families adapt smoothly with a strong support network of fellow Japanese families, dedicated shuttle services to Japanese international schools, community celebrations of traditional festivals like Matsuri, and on-site staff familiar with basic Japanese etiquette.",
    },
  ] as FaqItem[],
};

export const KOREAN_DESK_CONTENT = {
  badge: "Korea Desk · 한국 기업·주재원 전담",
  title: "Property Agent for Koreans",
  headline:
    "Elite Real Estate Solutions for the Korean Corporate, Expatriate & Business Community",
  taglineKr: "유연성을 바탕으로 한 정착 및 확장 (Settle + Scale with Flexibility)",
  introEn:
    "Welcome to Flexettle, your trusted institutional partner for premium commercial and residential real estate solutions for the Korean Corporate, Expatriate & Business Community. Supporting Korean companies in Delhi NCR, Korean expatriates relocating for employment, and Korean business leaders exploring India opportunities, we deliver curated spaces adhering strictly to international corporate and hospitality standards.",
  greetingKr: [
    "안녕하세요. 저희 회사 페이지를 방문해 주시고 소개를 해주셔서 감사합니다. 한국어를 완벽하게 구사하지 못해 죄송하지만 최선을 다하고 있으니 조금만 기다려주세요. 뜻이 있는 곳에 길이 있습니다. 저희는 2022년에 'FLEXETTLE: 귀하의 호스피탈리티 및 부동산 파트너'를 설립했습니다. 'Flexibility'와 'Settle-in'의 조합으로 당사가 관리하는 모든 상업용 임대, 임원 이주 지원, 투자 포트폴리오 업무를 관통하는 ‘유연성을 바탕으로 한 정착 및 확장(Settle + Scale with Flexibility)’이라는 정신을 완벽하게 대변합니다.",
    "저희는 델리 NCR 지역에서 한국 기업, 한국 주재원, 그리고 사업가들을 대상으로 부동산 서비스를 제공합니다. 기업용 주택 및 사무실 임대, 부동산 투자 및 수익화, 부동산 관리 서비스, 가구 및 가전제품 대여, 그리고 인테리어 시공 서비스 등 다양한 전문 분야를 보유하고 있습니다. 구르가온에 본사를 둔 저희는 한국 문화와 기업 윤리를 존중하며 최고 품질의 부동산 서비스를 제공합니다.",
  ],
  whyChoose: [
    {
      title: "Expat-Friendly Contracts",
      description:
        "Secure transparent lease agreements fully compliant with Indian laws and corporate relocation policies.",
    },
    {
      title: "Settling-In Services",
      description:
        "Dedicated onboarding support for utility setups, high-speed internet installation, FRRO, and neighborhood orientation.",
    },
    {
      title: "Verified Listings",
      description:
        "100% authenticated commercial offices and gated luxury residences across Gurugram's prime corridors.",
    },
  ],
  commercialServices: [
    {
      title: "Korean Business Centre in Gurugram",
      description:
        "Plug-and-play corporate hubs featuring institutional-grade infrastructure, advanced fiber connectivity, executive boardrooms, and seamless administrative support.",
    },
    {
      title: "Office Agents for Korean Companies Gurugram",
      description:
        "Dedicated commercial sourcing, fire safety & NOC compliance audits, lease negotiations, fit-out supervision, and consolidated tax-efficient corporate invoicing.",
    },
  ],
  housingServices: [
    {
      title: "Korean Residence in Gurugram",
      description:
        "High-security luxury high-rise apartments featuring 100% power backup, multi-tier security, spacious modular kitchens for Korean appliances, and modern fitness centers.",
    },
    {
      title: "Serviced Apartment for Koreans in Gurugram",
      description:
        "Hassle-free long stays optimized for Korean expatriates with housekeeping, concierge support, and turnkey amenities.",
    },
    {
      title: "Property Agents for Koreans in Gurugram",
      description:
        "Trusted advisors guiding transparent documentation and smooth placement near KoreaTown @ Foyer, Sector 43 Korean Church, Kim's Mart, and international schools.",
    },
  ],
  bilingualScope: [
    "Corporate Housing and Office Leasing (기업 주택 및 사무실 임대)",
    "Serviced Apartments and Guesthouses (서비스 아파트 및 게스트하우스)",
    "Managed Offices and Coworking (관리형 사무실 및 공동 작업)",
    "Real Estate Investments and Property Monetization (부동산 투자 및 부동산 수익화)",
    "Property Management Services (자산 관리 서비스)",
    "Furniture & Appliances on Rent (가구 및 가전제품 임대)",
    "Interior Construction Services (인테리어 건설 서비스)",
  ],
  mission:
    "Our mission is to learn and serve more Korean companies and community members with unwavering professionalism and Korean business ethics—catering across freelancers, startups, SMEs, large corporates, and Korean MNCs.",
  officeHubs: [
    { name: "DLF Cyber City", slug: "dlf-cyber-city" },
    { name: "DLF Corporate Park", slug: "dlf-corporate-park" },
    { name: "Unitech Global Business Park", slug: "unitech-global-business-park" },
    { name: "Dhoot Time Tower", slug: "dhoot-time-tower" },
    { name: "Unitech Cyber Park", slug: "unitech-cyber-park" },
  ],
  livingHubs: [
    { name: "DLF Magnolias", slug: "dlf-magnolias" },
    { name: "DLF Aralias", slug: "dlf-aralias" },
    { name: "DLF The Crest", slug: "dlf-the-crest" },
    { name: "Suncity Platinum Towers", slug: "suncity-platinum-towers" },
    { name: "DLF Park Place", slug: "dlf-park-place" },
  ],
  faqs: [
    {
      question:
        "1. Why should corporate clients choose Flexettle as their primary Property Agents for Korean Nationals Gurugram?",
      answer:
        "Flexettle bridges language and cultural gaps for arriving expatriates with end-to-end relocation support—including localized home scouting, airtight lease drafting, corporate compliance checking, and swift FRRO registration assistance.",
    },
    {
      question:
        "2. Can Flexettle help Korean corporations set up physical offices in Gurugram?",
      answer:
        "Yes. As specialized Office Agents for Korean Companies in Gurugram, we secure strategic workspaces near major commercial hubs and the Korean Business Centre Gurugram to keep your team connected to key corporate networks.",
    },
    {
      question:
        "3. How does Flexettle support multinational corporations around the Korean Business Centre Gurugram?",
      answer:
        "We offer customized workspace solutions including fully managed offices, plug-and-play coworking setups, and independent corporate headquarters mapped near prime transit corridors to guarantee zero operational downtime.",
    },
    {
      question:
        "4. What specialized services do you provide as Office Agents for Korean Companies Gurugram?",
      answer:
        "We act as an extension of your legal, procurement, and HR teams—sourcing off-market commercial spaces, running strict fire safety and NOC compliance audits, managing commercial zoning, and handling vendor billing via single, tax-efficient corporate invoicing.",
    },
    {
      question:
        "5. Which premium neighborhoods are ideal for a secure Korean Residence Gurugram?",
      answer:
        "Modern luxury high-rises along Golf Course Road, Golf Course Extension Road, and Sohna Road offer direct connectivity to DLF Cyber City and undergo strict safety and amenities vetting prior to key handover.",
    },
    {
      question:
        "6. What features are included in your dedicated Housing for Korean Expats Gurugram?",
      answer:
        "Our curated Housing for Korean Expats meets international residential standards:",
      bullets: [
        "Power & Water: 100% uninterrupted electricity backup.",
        "Connectivity: Institutional-grade, high-speed Wi-Fi network connectivity.",
        "Layouts: Spacious modular kitchens built for traditional Korean cooking appliances.",
        "Furniture: Move-in ready appliances and flexible premium furniture rentals.",
      ],
    },
    {
      question:
        "7. Can you help corporate families settle down inside a popular Korean Community Housing Gurugram hub?",
      answer:
        "Yes. We proactively place families and executives in sought-after complexes such as M3M Heights (Sector 65) and Central Park—positioned near KoreaTown @ Foyer (Global Foyer Mall), the Gurugram Korean Church (Sector 43), and expat groceries like Ichiba and Kim's Mart.",
    },
  ] as FaqItem[],
};

export const ABOUT_CONTENT = {
  whoWeAreSubheading:
    "Premier Corporate Property Consultant Gurgaon: Commercial Leasing & Executive Housing",
  whoWeAre:
    'Founded in 2022, FLEXETTLE: Your Hospitality + Real Estate Partner is built on a name that fuses "Flexibility" and "Settle-in," perfectly expressing our guiding spirit: ‘Settle + Scale with Flexibility’. As a premier Corporate Real Estate Consultant Gurgaon, we bridge the gap between your business ambitions and physical workspaces through tailor-made property strategies.',
  whoWeAreParagraph2:
    "Our team of dedicated Corporate Property Experts Gurgaon and the wider Delhi NCR region provides data-driven advice for every commercial lease, executive relocation, and investment portfolio. Unlike a traditional Real Estate Agent in Gurgaon, our full-lifecycle capabilities allow us to acquire real estate, transform the infrastructure, manage daily operations, and market the asset—converting traditional properties into high-yield, flexible managed solutions.",
  whoWeArePillarsIntro:
    "As your trusted Corporate Property Consultant Gurgaon, we drive client success by being:",
  whoWeArePillars: [
    {
      title: "Empathic",
      description: "toward your unique business goals and team culture.",
    },
    {
      title: "Adaptable",
      description: "to diverse corporate environments and evolving market situations.",
    },
    {
      title: "Proactive",
      description: "with sharp problem-solving acumen at every stage of your transaction.",
    },
  ],
  whatWeDoIntro:
    "Whether you are a scaling startup, an established enterprise, or an institutional investor, we act as your strategic Real Estate Consultant in Gurgaon. We simplify the complexities of commercial property acquisition, leasing, and portfolio management so you never have to navigate the market alone.",
  whatWeDoSubIntro:
    "As a full-service Corporate Property Consultant Gurgaon, we deliver specialized solutions across every sector:",
  whatWeDoItems: [
    {
      title: "Office Space Leasing",
      description: "End-to-end support from initial workspace sourcing to final lease negotiations.",
    },
    {
      title: "Investment Advisory",
      description: "Curated access to high-yield commercial assets and portfolio growth strategies.",
    },
    {
      title: "Tenant Representation",
      description: "Conflict-free advocacy designed exclusively to protect your company's bottom line.",
    },
  ],
  whatWeDoValues:
    "Guided by our core values of continuous innovation and unwavering commitment, our Corporate Property Experts Gurgaon redefine real estate advisory by delivering enterprise leasing, corporate housing, asset investments, and monetization to everyone from freelancers to Fortune 500 MNCs.",
  whyChooseIntro:
    "The Gurgaon commercial market moves fast, and businesses need a strategic Corporate Real Estate Consultant Gurgaon who looks far beyond immediate transactions. Flexettle stands out among Property Experts in Gurgaon because of our transparent, client-centric approach:",
  whyChooseItems: [
    {
      icon: "analytics",
      title: "Local Market Intel",
      description: "Deep, actionable intelligence on upcoming developments, micro-markets, and zoning laws.",
    },
    {
      icon: "handshake",
      title: "Favourable Terms",
      description: "Strong developer and landlord networks that ensure optimal lease structures and cost savings.",
    },
    {
      icon: "verified_user",
      title: "Transparent Process",
      description: "Strict adherence to regulatory compliance, clear documentation, and legal clarity.",
    },
    {
      icon: "tune",
      title: "Tailored Solutions",
      description: "Workspaces and residences matched specifically to your corporate culture and budget.",
    },
  ],
  whyChooseClosing:
    "Working alongside a dedicated Property Consultant in Gurgaon means gaining a partner who unites owners, corporates, developers, and realtors to streamline premium Delhi-NCR transactions through trust and performance. As your Corporate Property Consultant Gurgaon, we handle every property complexity so you can focus entirely on scaling your business operations.",
  howWeCanHelpIntro:
    "Ready to make your next strategic move? Connect with a Corporate Real Estate Consultant Gurgaon today to explore how our team can support your growth:",
  howWeCanHelp: [
    {
      title: "Book a Property Consultation Gurugram",
      description:
        "Schedule a strategic session with a Property Agent in Gurgaon to align your commercial or residential goals with verified market opportunities.",
    },
    {
      title: "Talk to a Property Consultant Gurugram",
      description:
        "Connect directly with our Corporate Property Experts Gurgaon for immediate market trends, rental benchmarks, and high-yield investment corridors.",
    },
    {
      title: "Buy & Sell Property Services in Gurugram",
      description:
        "Navigate institutional transactions and Buy Sell Property in Gurgaon with verified listings, thorough legal due diligence, and accurate market valuations.",
    },
    {
      title: "Lease & Rent Property Services in Gurugram",
      description:
        "Secure Grade-A corporate offices or Lease Rent Property in Gurgaon featuring luxury executive residences tailored to MNC teams and families.",
    },
    {
      title: "Get a Real Estate Quote Gurugram",
      description:
        "Receive transparent financial breakdowns, competitive project comparisons, and reliable investment yield estimates from a leading Corporate Real Estate Consultant Gurgaon.",
    },
    {
      title: "Schedule a Site Visit Gurugram",
      description:
        "Arrange guided executive tours of Gurugram's top commercial towers and gated residential estates with our Property Experts in Gurgaon.",
    },
  ],
};

export const BLOGS: BlogSummary[] = [
  {
    slug: "compare-coworking-space-vs-managed-office-vs-business-centre",
    title:
      "Coworking Space vs Managed Office vs Business Centre: Which Workspace Is Right for You?",
    category: "Commercial Properties",
    excerpt:
      "Compare coworking spaces, managed offices, and business centres across exclusivity, branding, team size, move-in timelines, and CapEx vs OpEx economics.",
    readTime: "8 min read",
    hasFullPost: true,
  },
  {
    slug: "premium-office-space-lease-gurgaon-mg-golf-course-extension",
    title: "Premium Office Space Lease Gurugram MG Golf Course Extension",
    category: "Gurugram Real Estates",
    excerpt:
      "Explore Grade-A office space on lease in Gurugram across MG Road, Golf Course Road, and Golf Course Extension corridors.",
    readTime: "6 min read",
  },
  {
    slug: "how-office-design-boosts-employee-retention-productivity",
    title: "How Office Design Boosts Employee Retention & Productivity",
    category: "MNC's and Corporates",
    excerpt:
      "How acoustic zones, ergonomic layouts, natural daylight, and bespoke branding impact workforce retention in hybrid enterprises.",
    readTime: "5 min read",
  },
  {
    slug: "right-location-for-corporate-office-hubs-across-gurgaon",
    title: "Right Location for Corporate Office Hubs across Gurugram",
    category: "Gurugram Real Estates",
    excerpt:
      "Comparing DLF Cyber City, Golf Course Road, Sector 44, MG Road, and Udyog Vihar for transit, talent access, and rental efficiency.",
    readTime: "7 min read",
  },
  {
    slug: "managed-office-vs-traditional-lease-for-business-in-gurgaon",
    title: "Managed Office vs Traditional Lease for Business in Gurugram",
    category: "Commercial Properties",
    excerpt:
      "A CFO-ready comparison of lock-in periods, capital expenditure, fit-out timelines, and operational agility across Gurugram hubs.",
    readTime: "6 min read",
  },
  {
    slug: "checklist-for-large-corporate-office-space-leasing-gurgaon",
    title: "Checklist for Large Corporate Office Space Leasing Gurugram",
    category: "MNC's and Corporates",
    excerpt:
      "Essential zoning, fire NOC, power backup, CAM transparency, and expansion right clauses for enterprise floors above 10,000 sq. ft.",
    readTime: "7 min read",
  },
  {
    slug: "the-rise-of-flexible-workspaces-coworking-managed-offices-gurgaon",
    title: "The Rise of Flexible Workspaces: Coworking & Managed Offices Gurugram",
    category: "Property Monetization",
    excerpt:
      "Discover why Fortune 500s and GCCs are choosing Coworking and Managed Offices in Gurugram over traditional 9-year bare-shell leases.",
    readTime: "5 min read",
  },
  {
    slug: "gurgaon-office-leasing-market-growth-opportunities-emerging-hubs",
    title: "Gurugram Office Leasing Market: Growth Opportunities & Emerging Hubs",
    category: "Real Estate Investments",
    excerpt:
      "Tracking institutional absorption trends across Golf Course Extension, SPR, and Cyber City through 2026.",
    readTime: "6 min read",
  },
  {
    slug: "corporate-office-leasing-in-india-market-trends-growth-major-deals",
    title: "Corporate Office Leasing in India: Market Trends, Growth & Major Deals",
    category: "Real Estate Investments",
    excerpt:
      "How Global Capability Centres (GCCs) and East Asian multinationals are driving record Grade-A office demand in Delhi NCR.",
    readTime: "6 min read",
  },
  {
    slug: "lease-space-coworking-centre-gurgaon",
    title: "Lease Space for a Coworking or Business Centre in Gurugram",
    category: "Property Monetization",
    excerpt:
      "How property owners unlock higher yields by transforming idle commercial floors into managed coworking and business centres.",
    readTime: "5 min read",
  },
];

export const FEATURED_BLOG_POST = {
  slug: "compare-coworking-space-vs-managed-office-vs-business-centre",
  title:
    "Coworking Space vs Managed Office vs Business Centre: Which Workspace Is Right for You?",
  category: "Commercial Properties",
  readTime: "8 min read",
  intro: [
    "Choosing where your team works shapes everything from daily productivity and brand perception to cash flow and hiring velocity. As modern companies move away from rigid, multi-year commercial leases, three flexible models dominate the landscape: coworking spaces, managed offices, and business centres. Yet when founders and operations leaders compare Coworking vs Managed Office vs Business Centre options, the differences can feel subtle on paper while having a massive impact in practice.",
    "Whether you are searching for your first office space for startups or upgrading to a dedicated office space for small business operations, understanding how these models work—and how Flexettle bridges each category—ensures you never overpay for unused square footage or outgrow your floor plan too quickly.",
  ],
  comparisonRows: [
    {
      dimension: "Workspace Exclusivity",
      coworking: "Shared floors, common areas, and multi-tenant cabins",
      businessCentre: "Private suites with shared corridors and central reception",
      managedOffice: "100% private, dedicated office floor for one enterprise",
    },
    {
      dimension: "Customization & Branding",
      coworking: "Minimal personalization; standard operator decor",
      businessCentre: "Limited customization inside pre-furnished executive interiors",
      managedOffice: "Full custom layouts, brand colors, and interior signage",
    },
    {
      dimension: "Ideal Team Size",
      coworking: "1 to 20 seats",
      businessCentre: "2 to 30 seats",
      managedOffice: "20 to 300+ seats",
    },
    {
      dimension: "Move-In Timeline",
      coworking: "Immediate to 1 week",
      businessCentre: "Immediate to 1 week",
      managedOffice: "30 to 60 days for bespoke build-out",
    },
    {
      dimension: "Typical Tenure",
      coworking: "Month-to-month up to 12 months",
      businessCentre: "6 months to 2 years",
      managedOffice: "1 to 5 years (amortizing fit-out)",
    },
    {
      dimension: "Best Fit",
      coworking: "Early-stage founders, freelancers, agile pods",
      businessCentre: "Consultancies, legal/financial firms, satellite offices",
      managedOffice: "Scaling startups, SMEs, and enterprise GCC hubs",
    },
  ],
  stages: [
    {
      stage: "Bootstrapped & Pre-Seed (1–10 Employees)",
      description:
        "Every rupee goes toward product development and customer acquisition. Securing a vibrant coworking hub eliminates security deposit traps and utility setup delays, providing plug-and-play internet, ergonomic seating, and bookable boardrooms.",
    },
    {
      stage: "Seed Stage & Early Traction (10–25 Employees)",
      description:
        "As product-market fit solidifies, daily stand-ups, sales calls, and engineering sprints require acoustic separation. A dedicated private cabin inside a coworking hub or a compact business centre suite preserves flexible exit terms.",
    },
    {
      stage: "Series A & Growth Stage (25–150+ Employees)",
      description:
        "Post-Series A marks the decisive tipping point. Enterprise client visits and IP protection demand biometric access control, proprietary boardrooms, custom town-hall zones, and cohesive company branding in a bespoke managed office.",
    },
  ],
  financialBenefits: [
    {
      title: "Zero CapEx Amortization",
      description:
        "Instead of draining working capital on carpentry, HVAC, and electrical fit-outs, your workspace provider funds the build-out and amortizes it into predictable monthly OpEx.",
    },
    {
      title: "Single-Invoice Predictability",
      description:
        "Rent, high-speed leased lines, 100% power backup, Common Area Maintenance (CAM), housekeeping, and pantry supplies consolidate into one transparent monthly bill.",
    },
    {
      title: "Preserved Runway",
      description:
        "Capital that would sit locked in depreciating office furniture and heavy deposits remains available for engineering talent, go-to-market growth, and product launches.",
    },
  ],
  faqs: [
    {
      question:
        "Q1. What is the main difference between a coworking space, a managed office, and a business centre?",
      answer:
        "A coworking space offers shared workspaces billed per seat, a business centre provides ready-to-use private executive suites with shared administrative support, and a managed office delivers a 100% private, custom-built, and branded office floor operated exclusively for one company under a single monthly invoice.",
    },
    {
      question: "Q2. When should a startup switch from coworking to a managed office?",
      answer:
        "In most evaluations, 20 to 25 employees is the ideal tipping point. At this size, renting multiple private cabins in a coworking facility often becomes more expensive per seat than leasing a dedicated managed office with private meeting rooms, custom branding, and enhanced data security.",
    },
    {
      question:
        "Q3. Are managed offices cheaper than traditional commercial leases for small businesses?",
      answer:
        "Yes, especially in terms of upfront cash flow. Managed offices eliminate heavy capital expenditure (CapEx) on interior fit-outs, furniture, IT setup, and large security deposits, converting all workspace costs into a predictable monthly operating expense (OpEx).",
    },
    {
      question:
        "Q4. How quickly can a company move into a managed office compared to a coworking space?",
      answer:
        "Coworking spaces and business centres allow immediate to 1-week move-ins because desks and cabins are pre-built. A bespoke managed office typically takes 30 to 60 days to design, build out, and hand over depending on floor size and customization.",
    },
    {
      question:
        "Q5. Can flexible workspaces accommodate sudden team expansion or downsizing?",
      answer:
        "Yes. Through Flexettle, businesses can add overflow coworking seats on short notice, negotiate expansion rights for adjacent bays, or reconfigure modular layouts inside managed offices without breaking a long-term lease.",
    },
  ] as FaqItem[],
};

export function getPropertyBySlug(slug: string): PropertyItem | undefined {
  return PROPERTIES.find((p) => p.slug === slug);
}

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return ALL_13_SERVICES.find((s) => s.slug === slug);
}
