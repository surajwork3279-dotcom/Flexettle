import { SITE_INFO } from "@/data/flexettle";
import { resolveBlogFaqs } from "@/lib/blogFaqs";
import {
  normalizePagePath,
  type BlogPost,
  type FaqSectionItem,
  type SchemaEntity,
  type SchemaTemplateType,
  type SchemaValidationIssue,
  type SchemaValidationResult,
  type SiteGlobalSettings,
} from "@/lib/cmsTypes";
import { resolveSiteUrl, toAbsoluteUrl } from "./metadata";

function extractJsonErrorLocation(
  jsonText: string,
  errorMessage: string
): { line?: number; column?: number } {
  const posMatch = errorMessage.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    const prefix = jsonText.slice(0, pos);
    const lines = prefix.split("\n");
    return {
      line: lines.length,
      column: lines[lines.length - 1].length + 1,
    };
  }
  const lineColMatch = errorMessage.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    return { line: Number(lineColMatch[1]), column: Number(lineColMatch[2]) };
  }
  return {};
}

const REQUIRED_PROPERTIES: Record<string, string[]> = {
  Organization: ["name", "url"],
  WebSite: ["name", "url"],
  WebPage: ["name", "url"],
  LocalBusiness: ["name", "address"],
  Service: ["name", "provider"],
  Article: ["headline", "author", "datePublished"],
  BlogPosting: ["headline", "author", "datePublished"],
  BreadcrumbList: ["itemListElement"],
  FAQPage: ["mainEntity"],
};

const RECOMMENDED_PROPERTIES: Record<string, string[]> = {
  Organization: ["logo", "sameAs", "telephone", "address"],
  WebSite: ["publisher", "potentialAction"],
  WebPage: ["description", "isPartOf"],
  LocalBusiness: ["telephone", "image", "url", "priceRange"],
  Service: ["serviceType", "description", "areaServed"],
  Article: ["description", "image", "publisher", "dateModified", "mainEntityOfPage"],
  BlogPosting: ["description", "image", "publisher", "dateModified", "mainEntityOfPage"],
  BreadcrumbList: [],
  FAQPage: [],
};

function hasPropertyValue(obj: Record<string, unknown>, key: string): boolean {
  const v = obj[key];
  if (v === undefined || v === null) return false;
  if (typeof v === "string") return v.trim().length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") return Object.keys(v as object).length > 0;
  return true;
}

export function validateSchemaEntities(
  entities: SchemaEntity[]
): SchemaValidationResult {
  const errors: SchemaValidationIssue[] = [];
  const warnings: SchemaValidationIssue[] = [];

  const seenTypes = new Map<string, string>();
  const seenIds = new Map<string, string>();

  for (const entity of entities) {
    const raw = (entity.jsonLd || "").trim();
    if (!raw) {
      errors.push({
        entityId: entity.id,
        entityLabel: entity.label,
        severity: "error",
        code: "EMPTY_JSON",
        message: "JSON-LD content cannot be empty.",
      });
      continue;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid JSON syntax";
      const loc = extractJsonErrorLocation(raw, msg);
      errors.push({
        entityId: entity.id,
        entityLabel: entity.label,
        severity: "error",
        code: "JSON_SYNTAX_ERROR",
        message: `Invalid JSON syntax: ${msg}`,
        ...loc,
      });
      continue;
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      errors.push({
        entityId: entity.id,
        entityLabel: entity.label,
        severity: "error",
        code: "ROOT_NOT_OBJECT",
        message: "JSON-LD root must be a JSON object ({ ... }).",
      });
      continue;
    }

    const obj = parsed as Record<string, unknown>;
    const context = obj["@context"];
    if (
      typeof context !== "string" ||
      !context.toLowerCase().includes("schema.org")
    ) {
      errors.push({
        entityId: entity.id,
        entityLabel: entity.label,
        severity: "error",
        code: "MISSING_CONTEXT",
        message: 'Missing or invalid "@context". Expected "https://schema.org".',
      });
    }

    const rawType = obj["@type"];
    const types = Array.isArray(rawType)
      ? rawType.map(String)
      : typeof rawType === "string" && rawType.trim()
        ? [rawType.trim()]
        : [];

    if (types.length === 0) {
      errors.push({
        entityId: entity.id,
        entityLabel: entity.label,
        severity: "error",
        code: "MISSING_TYPE",
        message: 'Missing required "@type" property.',
      });
      continue;
    }

    const primaryType = types[0];

    // Duplicate detection among enabled entities
    if (entity.enabled) {
      const prevTypeLabel = seenTypes.get(primaryType);
      if (prevTypeLabel) {
        warnings.push({
          entityId: entity.id,
          entityLabel: entity.label,
          severity: "warning",
          code: "DUPLICATE_TYPE",
          message: `Duplicate active @type "${primaryType}" detected (also in "${prevTypeLabel}"). Disable or merge one to prevent conflicting structured data.`,
        });
      } else {
        seenTypes.set(primaryType, entity.label);
      }

      if (typeof obj["@id"] === "string" && obj["@id"].trim()) {
        const cleanId = obj["@id"].trim();
        const prevIdLabel = seenIds.get(cleanId);
        if (prevIdLabel) {
          errors.push({
            entityId: entity.id,
            entityLabel: entity.label,
            severity: "error",
            code: "DUPLICATE_ID",
            message: `Duplicate @id "${cleanId}" also used in "${prevIdLabel}".`,
          });
        } else {
          seenIds.set(cleanId, entity.label);
        }
      }
    }

    // Required & Recommended property linting
    const reqProps = REQUIRED_PROPERTIES[primaryType] ?? [];
    for (const prop of reqProps) {
      if (!hasPropertyValue(obj, prop)) {
        errors.push({
          entityId: entity.id,
          entityLabel: entity.label,
          severity: "error",
          code: "MISSING_REQUIRED_PROPERTY",
          message: `Missing required ${primaryType} property: "${prop}".`,
        });
      }
    }

    const recProps = RECOMMENDED_PROPERTIES[primaryType] ?? [];
    for (const prop of recProps) {
      if (!hasPropertyValue(obj, prop)) {
        warnings.push({
          entityId: entity.id,
          entityLabel: entity.label,
          severity: "warning",
          code: "MISSING_RECOMMENDED_PROPERTY",
          message: `Recommended ${primaryType} property "${prop}" is missing.`,
        });
      }
    }

    // FAQPage item structure check
    if (primaryType === "FAQPage" && Array.isArray(obj.mainEntity)) {
      const badItems = obj.mainEntity.filter((entry) => {
        if (!entry || typeof entry !== "object") return true;
        const e = entry as Record<string, unknown>;
        const ans = e.acceptedAnswer as Record<string, unknown> | undefined;
        return !e.name || !ans?.text;
      });
      if (badItems.length > 0) {
        errors.push({
          entityId: entity.id,
          entityLabel: entity.label,
          severity: "error",
          code: "INVALID_FAQ_ITEM",
          message: `${badItems.length} FAQ item(s) are missing "name" or "acceptedAnswer.text".`,
        });
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function createSchemaTemplate(
  type: SchemaTemplateType,
  ctx: {
    siteUrl?: string;
    pageTitle?: string;
    pageDescription?: string;
    pagePath?: string;
    imageUrl?: string;
    faqs?: FaqSectionItem[];
  } = {}
): string {
  const siteUrl = (ctx.siteUrl || "https://flexettle.com").replace(/\/+$/, "");
  const cleanPath = normalizePagePath(ctx.pagePath || "/");
  const fullUrl = `${siteUrl}${cleanPath === "/" ? "" : cleanPath}`;
  const title = ctx.pageTitle || "Flexettle Corporate Real Estate";
  const desc =
    ctx.pageDescription ||
    "Grade-A corporate workspaces, executive residences, and dedicated Japanese & Korean expat advisory in Gurugram.";
  const image = toAbsoluteUrl(
    ctx.imageUrl || "/images/hero-cyber-city.webp",
    siteUrl
  );

  const templates: Record<SchemaTemplateType, Record<string, unknown>> = {
    Organization: {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${siteUrl}#organization`,
      name: "Flexettle",
      legalName: SITE_INFO.legalEntity,
      url: siteUrl,
      logo: `${siteUrl}/icon.svg`,
      telephone: SITE_INFO.phoneDisplay,
      address: {
        "@type": "PostalAddress",
        streetAddress: "1st Floor, Plot No 44, Sector 44, near HUDA City Centre",
        addressLocality: "Gurugram",
        addressRegion: "Haryana",
        postalCode: "122003",
        addressCountry: "IN",
      },
      sameAs: Object.values(SITE_INFO.socials),
    },
    WebSite: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${siteUrl}#website`,
      name: "Flexettle",
      url: siteUrl,
      publisher: { "@id": `${siteUrl}#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/properties?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    WebPage: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${fullUrl}#webpage`,
      name: title,
      description: desc,
      url: fullUrl,
      isPartOf: { "@id": `${siteUrl}#website` },
    },
    LocalBusiness: {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: title,
      description: desc,
      url: fullUrl,
      image,
      telephone: SITE_INFO.phoneDisplay,
      priceRange: "₹₹₹",
      areaServed: "Gurugram, Delhi NCR",
      address: {
        "@type": "PostalAddress",
        streetAddress: "1st Floor, Plot No 44, Sector 44, near HUDA City Centre",
        addressLocality: "Gurugram",
        addressRegion: "Haryana",
        postalCode: "122003",
        addressCountry: "IN",
      },
    },
    Service: {
      "@context": "https://schema.org",
      "@type": "Service",
      name: title,
      serviceType: title,
      description: desc,
      provider: { "@id": `${siteUrl}#organization` },
      areaServed: { "@type": "City", name: "Gurugram, Delhi NCR" },
      url: fullUrl,
    },
    Article: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description: desc,
      image,
      author: { "@type": "Organization", name: "Flexettle Advisory Desk" },
      publisher: {
        "@type": "Organization",
        name: "Flexettle",
        logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
      },
      datePublished: new Date().toISOString(),
      dateModified: new Date().toISOString(),
      mainEntityOfPage: { "@type": "WebPage", "@id": fullUrl },
    },
    BlogPosting: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: title,
      description: desc,
      image,
      author: { "@type": "Organization", name: "Flexettle Advisory Desk" },
      publisher: {
        "@type": "Organization",
        name: "Flexettle",
        logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
      },
      datePublished: new Date().toISOString(),
      dateModified: new Date().toISOString(),
      mainEntityOfPage: { "@type": "WebPage", "@id": fullUrl },
    },
    BreadcrumbList: {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: buildBreadcrumbElements(cleanPath, title, siteUrl),
    },
    FAQPage: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: (ctx.faqs && ctx.faqs.length > 0
        ? ctx.faqs
        : [
            {
              id: "1",
              question: "Which Gurugram corridors does Flexettle specialize in?",
              answer:
                "Flexettle covers Golf Course Road, DLF Cyber City, MG Road, Sector 44, Golf Course Extension Road, Udyog Vihar, and NH-48.",
            },
          ]
      ).map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    },
    Custom: {
      "@context": "https://schema.org",
      "@type": "Place",
      name: title,
      description: desc,
      url: fullUrl,
    },
  };

  return JSON.stringify(templates[type] ?? templates.WebPage, null, 2);
}

function buildBreadcrumbElements(
  cleanPath: string,
  pageTitle: string,
  siteUrl: string
) {
  const segments = cleanPath.split("/").filter(Boolean);
  const items: {
    "@type": string;
    position: number;
    name: string;
    item: string;
  }[] = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: siteUrl,
    },
  ];
  let acc = "";
  segments.forEach((seg, idx) => {
    acc += `/${seg}`;
    const isLast = idx === segments.length - 1;
    items.push({
      "@type": "ListItem",
      position: idx + 2,
      name: isLast
        ? pageTitle
        : seg
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" "),
      item: `${siteUrl}${acc}`,
    });
  });
  return items;
}

export function buildAutoBlogSchemas(
  post: BlogPost,
  globalSettings: SiteGlobalSettings
): SchemaEntity[] {
  if (post.disableAutoSchema) return [];
  const siteUrl = resolveSiteUrl(globalSettings);
  const postUrl = `${siteUrl}/blogs/${post.slug}`;
  const imageAbs = toAbsoluteUrl(
    post.coverImage || globalSettings.defaultOgImage || "/images/hero-cyber-city.webp",
    siteUrl
  );

  const blogPosting: SchemaEntity = {
    id: `auto_blogposting_${post.slug}`,
    label: "Auto: BlogPosting",
    schemaType: "BlogPosting",
    enabled: true,
    isAutoGenerated: true,
    jsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.seo?.metaDescription || post.metaDescription || post.excerpt,
        image: imageAbs,
        author: {
          "@type": "Person",
          name: post.author || "Flexettle Advisory Desk",
        },
        publisher: {
          "@type": "Organization",
          name: globalSettings.brandName || "Flexettle",
          logo: {
            "@type": "ImageObject",
            url: `${siteUrl}/icon.svg`,
          },
        },
        datePublished: post.publishedAt || `${post.publishDate}T09:00:00.000Z`,
        dateModified: post.updatedAt || post.publishedAt || `${post.publishDate}T09:00:00.000Z`,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": postUrl,
        },
        articleSection: post.category,
        keywords: (post.tags || []).join(", "),
      },
      null,
      2
    ),
  };

  const breadcrumbs: SchemaEntity = {
    id: `auto_breadcrumb_${post.slug}`,
    label: "Auto: BreadcrumbList",
    schemaType: "BreadcrumbList",
    enabled: true,
    isAutoGenerated: true,
    jsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blogs",
            item: `${siteUrl}/blogs`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: postUrl,
          },
        ],
      },
      null,
      2
    ),
  };

  const faqSchema = buildAutoFaqSchema(resolveBlogFaqs(post));
  return faqSchema ? [blogPosting, breadcrumbs, faqSchema] : [blogPosting, breadcrumbs];
}

export function buildAutoFaqSchema(faqs: FaqSectionItem[]): SchemaEntity | null {
  const validFaqs = faqs.filter((f) => f.question.trim() && f.answer.trim());
  if (validFaqs.length === 0) return null;
  return {
    id: "auto_faq_page",
    label: "Auto: FAQPage",
    schemaType: "FAQPage",
    enabled: true,
    isAutoGenerated: true,
    jsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: validFaqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.answer,
          },
        })),
      },
      null,
      2
    ),
  };
}

/**
 * Resolves final deduplicated, strictly valid JSON-LD payloads for SSR output.
 * Custom entities override auto-generated entities of the same @type so duplicate
 * schema blocks are never emitted.
 */
export function resolveRenderableSchemas(
  explicitEntities: SchemaEntity[],
  autoEntities: SchemaEntity[] = []
): string[] {
  const enabledExplicit = explicitEntities.filter((e) => e.enabled);
  const coveredTypes = new Set<string>();
  const output: string[] = [];

  const tryPush = (entity: SchemaEntity, skipIfTypeCovered: boolean) => {
    try {
      const parsed = JSON.parse(entity.jsonLd) as Record<string, unknown>;
      if (!parsed || typeof parsed !== "object") return;
      const t = Array.isArray(parsed["@type"])
        ? String(parsed["@type"][0])
        : String(parsed["@type"] || "");
      if (!t) return;
      if (skipIfTypeCovered && coveredTypes.has(t)) return;
      coveredTypes.add(t);
      output.push(JSON.stringify(parsed));
    } catch {
      // Never emit broken JSON-LD into SSR HTML
    }
  };

  for (const entity of enabledExplicit) {
    tryPush(entity, false);
  }
  for (const auto of autoEntities) {
    if (auto.enabled) tryPush(auto, true);
  }

  return output;
}
