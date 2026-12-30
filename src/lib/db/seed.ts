import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import {
  ABOUT_CONTENT,
  ALL_13_SERVICES,
  BLOGS,
  FEATURED_BLOG_POST,
  JAPANESE_DESK_CONTENT,
  KOREAN_DESK_CONTENT,
  PROPERTIES,
  SITE_INFO,
} from "@/data/flexettle";
import {
  DEFAULT_BLOG_FAQS,
  SEEDED_BLOG_FAQS_BY_SLUG,
} from "@/lib/blogFaqs";
import {
  BLOG_CATEGORIES,
  createDefaultSeo,
  slugify,
  type BlogPost,
  type CmsUserRecord,
  type FaqSectionItem,
  type MediaAsset,
  type PageRecord,
  type RedirectRule,
  type SchemaEntity,
  type SiteSettingsBundle,
  type TaxonomyTerm,
  type TestimonialItem,
} from "@/lib/cmsTypes";
import { getUploadsDir } from "./client";
import { createEntityId, hashPassword } from "./password";

const DEFAULT_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://flexettle.com";

export function buildDefaultAdminUser(): CmsUserRecord {
  const now = new Date().toISOString();
  const username = (process.env.ADMIN_USERNAME || "admin").trim() || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin";
  const email = process.env.ADMIN_EMAIL || `${username}@flexettle.com`;
  return {
    id: "usr_admin_root",
    username,
    email,
    fullName: "Flexettle Administrator",
    passwordHash: hashPassword(password),
    role: "admin",
    isActive: true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function buildDefaultTestimonials(): TestimonialItem[] {
  return [
    {
      id: "test_kenji",
      initials: "KT",
      name: "Kenji Takahashi",
      role: "Managing Director · Japanese Automotive MNC",
      location: "DLF Cyber City & Golf Course Road",
      tag: "Japan Desk",
      quote:
        "Flexettle handled both our 12,000 sq. ft. Gurugram headquarters lease and executive residences for six relocating Japanese families. Their compliance rigor and landlord coordination saved us months.",
      rating: 5,
    },
    {
      id: "test_jisoo",
      initials: "JP",
      name: "Jisoo Park",
      role: "Head of India Operations · Korean Tech Enterprise",
      location: "Sector 54 & MG Road, Gurugram",
      tag: "Korea Desk",
      quote:
        "From shortlisting gated communities near KoreaTown to completing FRRO documentation and turnkey furniture setup, the Korea Desk made our team's transition to Gurugram effortless.",
      rating: 5,
    },
    {
      id: "test_ananya",
      initials: "AM",
      name: "Ananya Malhotra",
      role: "VP, Workplace & Real Estate · Global Consulting Firm",
      location: "Golf Course Extension Road",
      tag: "Corporate Leasing",
      quote:
        "What sets Flexettle apart is institutional transparency. Every Grade-A commercial benchmark, lease clause, and managed workspace comparison was delivered clearly with zero hidden surprises.",
      rating: 5,
    },
  ];
}

export function buildDefaultFaqs(): FaqSectionItem[] {
  const combined = [
    ...JAPANESE_DESK_CONTENT.faqs.slice(0, 3),
    ...KOREAN_DESK_CONTENT.faqs.slice(0, 3),
  ];
  return combined.map((item, idx) => ({
    id: `faq_seed_${idx + 1}`,
    question: item.question,
    answer: item.answer,
    bullets: item.bullets,
  }));
}

export function buildDefaultSettings(): SiteSettingsBundle {
  return {
    site_global: {
      brandName: SITE_INFO.brandName,
      legalEntity: SITE_INFO.legalEntity,
      tagline: SITE_INFO.tagline,
      siteUrl: DEFAULT_SITE_URL,
      defaultMetaTitleSuffix: "| Flexettle",
      defaultMetaDescription:
        "Flexettle offers trusted corporate real estate advisory Gurgaon, commercial leasing services, managed workspaces, expat housing, and turnkey office solutions.",
      defaultOgImage: "/images/hero-cyber-city.webp",
      phoneDisplay: SITE_INFO.phoneDisplay,
      phoneHref: SITE_INFO.phoneHref,
      whatsappHref: SITE_INFO.whatsappHref,
      email: SITE_INFO.email,
      corporateOffice: SITE_INFO.corporateOfficeFull,
      registeredOffice: SITE_INFO.registeredOfficeFull,
      socials: { ...SITE_INFO.socials },
      discourageSearchEngines: false,
      allowSeoManagerCustomCode: false,
      globalCustomHead: "",
      globalCustomFooter: "",
    },
    navigation: {
      ecosystemLabel: "FLEXETTLE ECOSYSTEM:",
      ecosystemLinks: [
        {
          id: "eco_flexespaces",
          label: "Coworking & Coliving Spaces (Flexespaces)",
          href: "https://flexespace.vercel.app/",
          enabled: true,
          openInNewTab: true,
        },
        {
          id: "eco_flexewealth",
          label: "Portfolio Management (Flexewealth)",
          href: "https://flexewealth.vercel.app/",
          enabled: true,
          openInNewTab: true,
        },
      ],
      headerLinks: [
        { id: "nav_home", label: "Home", href: "/", enabled: true },
        { id: "nav_services", label: "Services", href: "/services", enabled: true },
        { id: "nav_properties", label: "Properties", href: "/properties", enabled: true },
        { id: "nav_about", label: "About Us", href: "/about-us", enabled: true },
        { id: "nav_blogs", label: "Blogs", href: "/blogs", enabled: true },
      ],
      headerCtaLabel: "Schedule Consultation",
      headerCtaMobileLabel: "Consult",
      headerCtaHref: "/#contact",
      footerColumns: [
        {
          id: "col_associate",
          heading: "ASSOCIATE WITH US",
          links: [
            {
              id: "f_partner",
              label: "Partner With Us (Owners & Developers)",
              href: "#partner-modal",
              enabled: true,
            },
            {
              id: "f_mandates",
              label: "Institutional & Corporate Mandates",
              href: "/contact",
              enabled: true,
            },
            {
              id: "f_monetize",
              label: "Asset Monetization Inquiries",
              href: "/services/real-estate-investments-monetization",
              enabled: true,
            },
            {
              id: "f_careers",
              label: "Careers",
              href: "/contact",
              enabled: true,
            },
          ],
        },
        {
          id: "col_relevant",
          heading: "RELEVANT LINKS",
          links: [
            { id: "f_home", label: "Home", href: "/", enabled: true },
            { id: "f_about", label: "About Us", href: "/about-us", enabled: true },
            { id: "f_services", label: "Services", href: "/services", enabled: true },
            { id: "f_props", label: "Properties", href: "/properties", enabled: true },
            {
              id: "f_jp",
              label: "Japanese Desk",
              href: "/services/property-agent-for-japanese",
              enabled: true,
            },
            {
              id: "f_kr",
              label: "Korean Desk",
              href: "/services/property-agent-for-koreans",
              enabled: true,
            },
            { id: "f_blogs", label: "Blogs", href: "/blogs", enabled: true },
            {
              id: "f_call",
              label: "Book a Video Call",
              href: "/#contact",
              enabled: true,
            },
          ],
        },
        {
          id: "col_verticals",
          heading: "OTHER VERTICALS",
          links: [
            {
              id: "f_v_spaces",
              label: "Managed Coworking & Coliving — Flexespaces",
              href: "https://flexespace.vercel.app/",
              enabled: true,
              openInNewTab: true,
            },
            {
              id: "f_v_wealth",
              label: "Portfolio Management — Flexewealth",
              href: "https://flexewealth.vercel.app/",
              enabled: true,
              openInNewTab: true,
            },
          ],
        },
      ],
      footerCopyright: `© 2026 Flexettle (${SITE_INFO.legalEntity}). All rights reserved.`,
    },
    robots_txt: {
      mode: "structured",
      crawlers: [
        { userAgent: "*", enabled: true, allow: ["/"], disallow: ["/admin", "/admin/", "/api/"] },
        { userAgent: "Googlebot", enabled: true, allow: ["/"], disallow: ["/admin", "/admin/", "/api/"] },
        { userAgent: "Bingbot", enabled: true, allow: ["/"], disallow: ["/admin", "/admin/", "/api/"] },
        { userAgent: "GPTBot", enabled: true, allow: ["/"], disallow: ["/admin", "/admin/", "/api/"] },
        { userAgent: "OAI-SearchBot", enabled: true, allow: ["/"], disallow: ["/admin", "/admin/", "/api/"] },
        { userAgent: "ChatGPT-User", enabled: true, allow: ["/"], disallow: ["/admin", "/admin/", "/api/"] },
        { userAgent: "Google-Extended", enabled: true, allow: ["/"], disallow: ["/admin", "/admin/", "/api/"] },
        { userAgent: "ClaudeBot", enabled: true, allow: ["/"], disallow: ["/admin", "/admin/", "/api/"] },
        { userAgent: "anthropic-ai", enabled: true, allow: ["/"], disallow: ["/admin", "/admin/", "/api/"] },
        { userAgent: "PerplexityBot", enabled: true, allow: ["/"], disallow: ["/admin", "/admin/", "/api/"] },
      ],
      customRawRules: "",
      includeSitemap: true,
      includeHost: true,
    },
    tracking: {
      gtm: { containerId: "", enabled: false },
      ga4: { measurementId: "", enabled: false },
      googleAds: { conversionId: "", conversionLabel: "", enabled: false },
      metaPixel: { pixelId: "", enabled: false },
      verification: { googleSiteVerification: "", bingSiteVerification: "" },
      customTags: [],
    },
    global_testimonials: buildDefaultTestimonials(),
    global_faqs: buildDefaultFaqs(),
  };
}

function makeBreadcrumbSchema(
  siteUrl: string,
  items: { name: string; path: string }[]
): SchemaEntity {
  return {
    id: `sch_bc_${slugify(items[items.length - 1]?.path || "home") || "home"}`,
    label: "BreadcrumbList",
    schemaType: "BreadcrumbList",
    enabled: true,
    isAutoGenerated: true,
    jsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: item.name,
          item: `${siteUrl}${item.path === "/" ? "" : item.path}`,
        })),
      },
      null,
      2
    ),
  };
}

function makeWebPageSchema(
  siteUrl: string,
  slug: string,
  name: string,
  description: string
): SchemaEntity {
  const url = `${siteUrl}${slug === "/" ? "" : slug}`;
  return {
    id: `sch_wp_${slugify(slug) || "home"}`,
    label: "WebPage",
    schemaType: "WebPage",
    enabled: true,
    isAutoGenerated: true,
    jsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name,
        description,
        isPartOf: { "@id": `${siteUrl}#website` },
      },
      null,
      2
    ),
  };
}

export function buildSeedPages(): PageRecord[] {
  const now = new Date().toISOString();
  const siteUrl = DEFAULT_SITE_URL;
  const pages: PageRecord[] = [];

  const homeOrgSchema: SchemaEntity = {
    id: "sch_home_org",
    label: "Organization (Flexettle)",
    schemaType: "Organization",
    enabled: true,
    isAutoGenerated: true,
    jsonLd: JSON.stringify(
      {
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
      null,
      2
    ),
  };

  const homeWebsiteSchema: SchemaEntity = {
    id: "sch_home_website",
    label: "WebSite",
    schemaType: "WebSite",
    enabled: true,
    isAutoGenerated: true,
    jsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${siteUrl}#website`,
        url: siteUrl,
        name: "Flexettle",
        publisher: { "@id": `${siteUrl}#organization` },
      },
      null,
      2
    ),
  };

  // Core system pages
  pages.push(
    {
      id: "page_home",
      slug: "/",
      parentId: null,
      title: "Home",
      pageType: "system",
      status: "published",
      sortOrder: 1,
      content: {
        heroEyebrow:
          "Trusted Corporate Real Estate Advisory, Office Leasing & Housing services",
        h1: "Trusted Corporate Real Estate Advisory, Commercial Leasing & Housing Services in Gurgaon",
        intro:
          "Welcome to Flexettle.com, your premier partner for corporate real estate advisory Gurgaon. Navigating the fast-paced commercial and residential property market in the Millennium City requires precision, local insight, and unwavering integrity. Whether you are a multinational enterprise setting up a new regional headquarters, a fast-growing startup scaling your team, or an expatriate relocating to NCR, our commercial leasing advisory Gurgaon team delivers seamless, transparent, and data-backed property solutions tailored to your exact operational goals.",
        sections: [],
      },
      seo: createDefaultSeo(
        "Corporate Real Estate & Commercial Leasing Advisory Gurgaon",
        "Flexettle offers trusted corporate real estate advisory Gurgaon, commercial leasing services, managed workspaces, expat housing, and turnkey office solutions.",
        "/",
        "website",
        "/images/hero-cyber-city.webp"
      ),
      schemas: [
        homeOrgSchema,
        homeWebsiteSchema,
        makeWebPageSchema(
          siteUrl,
          "/",
          "Corporate Real Estate & Commercial Leasing Advisory Gurgaon",
          "Flexettle offers trusted corporate real estate advisory Gurgaon, commercial leasing services, managed workspaces, expat housing, and turnkey office solutions."
        ),
      ],
      customHead: "",
      customFooter: "",
      sitemapInclude: true,
      sitemapPriority: 1.0,
      sitemapChangeFreq: "weekly",
      isDeletable: false,
      publishedAt: now,
      createdBy: "admin",
      updatedBy: "admin",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "page_services",
      slug: "/services",
      parentId: null,
      title: "Services",
      pageType: "system",
      status: "published",
      sortOrder: 2,
      content: {
        heroEyebrow: "Institutional Advisory · 13 Specialized Services",
        h1: "Services Offered by Flexettle",
        intro:
          "Flexettle Services deliver data-driven, end-to-end real estate solutions across Gurugram, Delhi, and NCR, built for owners, corporates, developers, flex space operators, and realtors. From spatial optimization to long-term wealth creation, every engagement is structured to protect downside risk and maximize yields.",
        sections: [],
      },
      seo: createDefaultSeo(
        "Commercial Leasing & Asset Management in Delhi NCR | Flexettle",
        "Flexettle offers institutional-grade commercial leasing, corporate housing, portfolio management, and turnkey flex space solutions across Gurgaon, Delhi & NCR.",
        "/services",
        "website"
      ),
      schemas: [
        makeWebPageSchema(
          siteUrl,
          "/services",
          "Commercial Leasing & Asset Management in Delhi NCR | Flexettle",
          "Flexettle offers institutional-grade commercial leasing, corporate housing, portfolio management, and turnkey flex space solutions across Gurgaon, Delhi & NCR."
        ),
        makeBreadcrumbSchema(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ]),
      ],
      customHead: "",
      customFooter: "",
      sitemapInclude: true,
      sitemapPriority: 0.9,
      sitemapChangeFreq: "weekly",
      isDeletable: false,
      publishedAt: now,
      createdBy: "admin",
      updatedBy: "admin",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "page_properties",
      slug: "/properties",
      parentId: null,
      title: "Properties",
      pageType: "system",
      status: "published",
      sortOrder: 3,
      content: {
        heroEyebrow: "Verified Gurugram Portfolio",
        h1: "Properties in Gurugram",
        intro:
          "Explore verified residential and commercial corporate real estate properties in Gurugram across Golf Course Road, Cyber City, MG Road, and Sector 44.",
        sections: [],
      },
      seo: createDefaultSeo(
        "Properties in Gurugram — Verified Residences & Commercial Hubs | Flexettle",
        "Explore verified residential and commercial corporate real estate properties in Gurugram across Golf Course Road, Cyber City, MG Road, and Sector 44.",
        "/properties",
        "website"
      ),
      schemas: [
        makeWebPageSchema(
          siteUrl,
          "/properties",
          "Properties in Gurugram — Verified Residences & Commercial Hubs",
          "Verified residential and commercial real estate across Gurugram corridors."
        ),
        makeBreadcrumbSchema(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Properties", path: "/properties" },
        ]),
      ],
      customHead: "",
      customFooter: "",
      sitemapInclude: true,
      sitemapPriority: 0.9,
      sitemapChangeFreq: "daily",
      isDeletable: false,
      publishedAt: now,
      createdBy: "admin",
      updatedBy: "admin",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "page_about",
      slug: "/about-us",
      parentId: null,
      title: "About Us",
      pageType: "system",
      status: "published",
      sortOrder: 4,
      content: {
        heroEyebrow: "Est. 2022 · Settle + Scale with Flexibility",
        h1: "Who We Are",
        intro: ABOUT_CONTENT.whoWeAre,
        sections: [],
      },
      seo: createDefaultSeo(
        "Corporate Property Consultant Gurgaon | Commercial & Housing",
        "Looking for Corporate Property Experts in Gurgaon? Flexettle simplifies commercial office leasing, buy/sell investments, and corporate housing in Delhi NCR.",
        "/about-us",
        "website",
        "/images/about-profile.webp"
      ),
      schemas: [
        makeWebPageSchema(
          siteUrl,
          "/about-us",
          "Corporate Property Consultant Gurgaon | Commercial & Housing",
          "Looking for Corporate Property Experts in Gurgaon? Flexettle simplifies commercial office leasing, buy/sell investments, and corporate housing in Delhi NCR."
        ),
        makeBreadcrumbSchema(siteUrl, [
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about-us" },
        ]),
      ],
      customHead: "",
      customFooter: "",
      sitemapInclude: true,
      sitemapPriority: 0.8,
      sitemapChangeFreq: "monthly",
      isDeletable: false,
      publishedAt: now,
      createdBy: "admin",
      updatedBy: "admin",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "page_blogs",
      slug: "/blogs",
      parentId: null,
      title: "Flexettle Journal (Blogs)",
      pageType: "system",
      status: "published",
      sortOrder: 5,
      content: {
        heroEyebrow: "Flexettle Journal",
        h1: "Market Insights & Advisory Guides",
        intro:
          "Explore Gurugram office leasing benchmarks, managed office comparisons, corporate housing strategies, and real estate investment guides.",
        sections: [],
      },
      seo: createDefaultSeo(
        "Flexettle Journal — Corporate Real Estate Insights | Gurugram",
        "Explore Gurugram office leasing benchmarks, managed office comparisons, corporate housing strategies, and real estate investment guides from Flexettle.",
        "/blogs",
        "website"
      ),
      schemas: [
        makeWebPageSchema(
          siteUrl,
          "/blogs",
          "Flexettle Journal",
          "Corporate real estate insights and Gurugram market benchmarks."
        ),
        makeBreadcrumbSchema(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Blogs", path: "/blogs" },
        ]),
      ],
      customHead: "",
      customFooter: "",
      sitemapInclude: true,
      sitemapPriority: 0.8,
      sitemapChangeFreq: "weekly",
      isDeletable: false,
      publishedAt: now,
      createdBy: "admin",
      updatedBy: "admin",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "page_contact",
      slug: "/contact",
      parentId: null,
      title: "Contact Us",
      pageType: "system",
      status: "published",
      sortOrder: 6,
      content: {
        heroEyebrow: `${SITE_INFO.legalEntity} · Gurugram, Delhi NCR`,
        h1: "Contact Our Corporate Real Estate Desk",
        intro:
          "Connect with Flexettle in Gurugram for corporate office leasing, executive expat residences, and real estate investment advisory.",
        sections: [],
      },
      seo: createDefaultSeo(
        "Contact Us — Real Estate Consultant in Gurugram | Flexettle",
        "Connect with Flexettle (Gangaur Realtech and Relocations Pvt Ltd) in Gurugram for corporate office leasing, executive expat residences, and real estate investment advisory.",
        "/contact",
        "website"
      ),
      schemas: [
        makeWebPageSchema(
          siteUrl,
          "/contact",
          "Contact Flexettle",
          "Schedule a 15-minute video call or visit our Gurugram offices."
        ),
        makeBreadcrumbSchema(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]),
      ],
      customHead: "",
      customFooter: "",
      sitemapInclude: true,
      sitemapPriority: 0.8,
      sitemapChangeFreq: "monthly",
      isDeletable: false,
      publishedAt: now,
      createdBy: "admin",
      updatedBy: "admin",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "page_privacy",
      slug: "/privacy-policy",
      parentId: null,
      title: "Privacy Policy",
      pageType: "system",
      status: "published",
      sortOrder: 7,
      content: {
        heroEyebrow: SITE_INFO.legalEntity,
        h1: "Privacy Policy",
        intro: "Privacy Policy for Flexettle.com, operated by Gangaur Realtech and Relocations Pvt Ltd.",
        sections: [],
      },
      seo: createDefaultSeo(
        "Privacy Policy | Flexettle",
        "Privacy Policy for Flexettle.com, operated by Gangaur Realtech and Relocations Pvt Ltd.",
        "/privacy-policy",
        "website"
      ),
      schemas: [
        makeWebPageSchema(siteUrl, "/privacy-policy", "Privacy Policy | Flexettle", "Privacy Policy for Flexettle.com."),
      ],
      customHead: "",
      customFooter: "",
      sitemapInclude: true,
      sitemapPriority: 0.3,
      sitemapChangeFreq: "yearly",
      isDeletable: false,
      publishedAt: now,
      createdBy: "admin",
      updatedBy: "admin",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "page_terms",
      slug: "/terms-and-conditions",
      parentId: null,
      title: "Terms & Conditions",
      pageType: "system",
      status: "published",
      sortOrder: 8,
      content: {
        heroEyebrow: SITE_INFO.legalEntity,
        h1: "Terms & Conditions",
        intro: "Terms and Conditions governing use of Flexettle.com.",
        sections: [],
      },
      seo: createDefaultSeo(
        "Terms & Conditions | Flexettle",
        "Terms and Conditions governing use of Flexettle.com, operated by Gangaur Realtech and Relocations Pvt Ltd.",
        "/terms-and-conditions",
        "website"
      ),
      schemas: [
        makeWebPageSchema(
          siteUrl,
          "/terms-and-conditions",
          "Terms & Conditions | Flexettle",
          "Terms and Conditions for Flexettle.com."
        ),
      ],
      customHead: "",
      customFooter: "",
      sitemapInclude: true,
      sitemapPriority: 0.3,
      sitemapChangeFreq: "yearly",
      isDeletable: false,
      publishedAt: now,
      createdBy: "admin",
      updatedBy: "admin",
      createdAt: now,
      updatedAt: now,
    }
  );

  // All 13 Service subpages
  ALL_13_SERVICES.forEach((service, idx) => {
    const slugPath = `/services/${service.slug}`;
    const isExpat =
      service.slug === "property-agent-for-japanese" ||
      service.slug === "property-agent-for-koreans";
    const serviceSchema: SchemaEntity = {
      id: `sch_svc_${service.slug}`,
      label: `Service (${service.shortTitle})`,
      schemaType: "Service",
      enabled: true,
      isAutoGenerated: true,
      jsonLd: JSON.stringify(
        {
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.title,
          serviceType: service.title,
          description: service.summary,
          provider: { "@id": `${siteUrl}#organization` },
          areaServed: {
            "@type": "City",
            name: "Gurugram, Delhi NCR",
          },
          url: `${siteUrl}${slugPath}`,
        },
        null,
        2
      ),
    };

    pages.push({
      id: `page_svc_${service.slug}`,
      slug: slugPath,
      parentId: "page_services",
      title: service.title,
      pageType: "service",
      status: "published",
      sortOrder: 100 + idx,
      content: {
        heroEyebrow: "Flexettle Corporate Advisory",
        h1: service.title,
        intro: service.summary,
        sections: [],
      },
      seo: createDefaultSeo(
        `${service.title} | Flexettle Gurugram`,
        service.summary,
        slugPath,
        "website",
        service.slug === "property-agent-for-japanese"
          ? "/images/japan-desk-apartment.webp"
          : service.slug === "property-agent-for-koreans"
            ? "/images/korea-desk-workspace.webp"
            : "/images/hero-cyber-city.webp"
      ),
      schemas: [
        serviceSchema,
        makeBreadcrumbSchema(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.shortTitle, path: slugPath },
        ]),
      ],
      customHead: "",
      customFooter: "",
      sitemapInclude: true,
      sitemapPriority: isExpat ? 0.9 : 0.8,
      sitemapChangeFreq: "monthly",
      isDeletable: false,
      publishedAt: now,
      createdBy: "admin",
      updatedBy: "admin",
      createdAt: now,
      updatedAt: now,
    });
  });

  // All 17 Property subpages
  PROPERTIES.forEach((prop, idx) => {
    const slugPath = `/properties/${prop.slug}`;
    const localBizSchema: SchemaEntity = {
      id: `sch_prop_${prop.slug}`,
      label: `LocalBusiness (${prop.name})`,
      schemaType: "LocalBusiness",
      enabled: true,
      isAutoGenerated: true,
      jsonLd: JSON.stringify(
        {
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: `${prop.name} — Flexettle Verified Listing`,
          description: prop.shortDescription,
          url: `${siteUrl}${slugPath}`,
          image: prop.heroImage.src.startsWith("http")
            ? prop.heroImage.src
            : `${siteUrl}${prop.heroImage.src}`,
          telephone: SITE_INFO.phoneDisplay,
          address: {
            "@type": "PostalAddress",
            streetAddress: prop.location,
            addressLocality: "Gurugram",
            addressRegion: "Haryana",
            addressCountry: "IN",
          },
          priceRange: prop.priceDisplay,
        },
        null,
        2
      ),
    };

    pages.push({
      id: `page_prop_${prop.slug}`,
      slug: slugPath,
      parentId: "page_properties",
      title: prop.name,
      pageType: "property",
      status: "published",
      sortOrder: 200 + idx,
      content: {
        heroEyebrow: `${prop.type} · ${prop.corridor}`,
        h1: prop.name,
        intro: prop.shortDescription,
        sections: [],
      },
      seo: createDefaultSeo(
        `${prop.name} — Property Detail View | Flexettle`,
        prop.shortDescription,
        slugPath,
        "website",
        prop.heroImage.src
      ),
      schemas: [
        localBizSchema,
        makeBreadcrumbSchema(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Properties", path: "/properties" },
          { name: prop.name, path: slugPath },
        ]),
      ],
      customHead: "",
      customFooter: "",
      sitemapInclude: true,
      sitemapPriority: 0.8,
      sitemapChangeFreq: "weekly",
      isDeletable: false,
      publishedAt: now,
      createdBy: "admin",
      updatedBy: "admin",
      createdAt: now,
      updatedAt: now,
    });
  });

  return pages;
}

export function buildInitialBlogs(): BlogPost[] {
  const featuredHtml = [
    ...FEATURED_BLOG_POST.intro.map((p) => `<p>${p}</p>`),
    "<h2>Bootstrapped to Series A: Choosing by Growth Stage</h2>",
    ...FEATURED_BLOG_POST.stages.map(
      (s) => `<h3>${s.stage}</h3><p>${s.description}</p>`
    ),
    "<h2>Beating High Upfront Costs: Zero CapEx Benefits</h2>",
    ...FEATURED_BLOG_POST.financialBenefits.map(
      (b) => `<h3>${b.title}</h3><p>${b.description}</p>`
    ),
  ].join("\n");

  return BLOGS.map((b, idx) => {
    const isFeaturedPost = b.slug === FEATURED_BLOG_POST.slug;
    const defaultContent = `<p>${b.excerpt}</p><h2>Executive Advisory Perspective</h2><p>Flexettle advises multinational enterprises, scaling startups, and Japanese &amp; Korean corporate teams across Gurugram's key Grade-A commercial and executive residential corridors. Speak with our advisory desk for tailored benchmarks, compliance checklists, and current availability.</p>`;
    const coverImage = isFeaturedPost
      ? "/images/korea-desk-workspace.webp"
      : idx % 2 === 0
        ? "/images/hero-cyber-city.webp"
        : "/images/japan-desk-apartment.webp";
    const publishDate = `2026-0${Math.max(1, 9 - Math.floor(idx / 2))}-${String(18 - idx).padStart(2, "0")}`;

    return {
      slug: b.slug,
      title: b.title,
      excerpt: b.excerpt,
      contentHtml: isFeaturedPost ? featuredHtml : defaultContent,
      coverImage,
      featuredImageAlt: b.title,
      featuredImageCaption: "",
      author: "Flexettle Advisory Desk",
      authorRole: "Corporate Real Estate Research",
      category: b.category,
      categories: [b.category],
      tags: [b.category, "Gurugram", "Corporate Real Estate"],
      readTime: b.readTime,
      publishDate,
      publishedAt: `${publishDate}T09:00:00.000Z`,
      scheduledAt: null,
      status: "published" as const,
      featured: Boolean(b.hasFullPost),
      metaTitle: `${b.title} | Flexettle`,
      metaDescription: b.excerpt,
      seo: createDefaultSeo(
        `${b.title} | Flexettle`,
        b.excerpt,
        `/blogs/${b.slug}`,
        "article",
        coverImage
      ),
      schemas: [],
      disableAutoSchema: false,
      sitemapInclude: true,
      sitemapPriority: 0.7,
      sitemapChangeFreq: "monthly",
      comparisonRows: isFeaturedPost
        ? FEATURED_BLOG_POST.comparisonRows
        : undefined,
      faqs: SEEDED_BLOG_FAQS_BY_SLUG[b.slug] ?? DEFAULT_BLOG_FAQS,
      updatedAt: "2026-12-09T00:00:00.000Z",
    };
  });
}

export function buildSeedTaxonomies(): TaxonomyTerm[] {
  const now = new Date().toISOString();
  const categories: TaxonomyTerm[] = BLOG_CATEGORIES.map((name) => ({
    id: `tax_cat_${slugify(name)}`,
    kind: "category",
    name,
    slug: slugify(name),
    description: `Flexettle articles on ${name}`,
    createdAt: now,
  }));

  const defaultTags = [
    "Gurugram",
    "Corporate Real Estate",
    "Grade-A Offices",
    "Japan Desk",
    "Korea Desk",
    "Managed Offices",
    "Coworking",
    "Expat Housing",
  ];
  const tags: TaxonomyTerm[] = defaultTags.map((name) => ({
    id: `tax_tag_${slugify(name)}`,
    kind: "tag",
    name,
    slug: slugify(name),
    description: "",
    createdAt: now,
  }));

  return [...categories, ...tags];
}

export function buildSeedRedirects(): RedirectRule[] {
  return [];
}

function guessMimeFromExt(ext: string): string {
  switch (ext.toLowerCase()) {
    case ".webp":
      return "image/webp";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".avif":
      return "image/avif";
    case ".svg":
      return "image/svg+xml";
    case ".gif":
      return "image/gif";
    default:
      return "application/octet-stream";
  }
}

async function walkImageFiles(
  rootDir: string,
  baseUrlPrefix: string,
  folderLabel: string
): Promise<MediaAsset[]> {
  const assets: MediaAsset[] = [];
  const now = new Date().toISOString();

  async function walk(currentDir: string, relParts: string[]) {
    let entries;
    try {
      entries = await readdir(/*turbopackIgnore: true*/ currentDir, {
        withFileTypes: true,
      });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "uploads" && folderLabel === "public") continue;
        await walk(fullPath, [...relParts, entry.name]);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (![".webp", ".png", ".jpg", ".jpeg", ".avif", ".svg", ".gif"].includes(ext)) {
          continue;
        }
        try {
          const st = await stat(/*turbopackIgnore: true*/ fullPath);
          const relPath = [...relParts, entry.name].join("/");
          const url = `${baseUrlPrefix}/${relPath}`;
          const humanTitle = entry.name
            .replace(/\.[^.]+$/, "")
            .replace(/[-_]+/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());
          const folder =
            relParts.length > 0 ? relParts.join("/") : folderLabel;
          assets.push({
            id: createEntityId("med"),
            filename: relPath.replace(/\//g, "__"),
            originalName: entry.name,
            url,
            mimeType: guessMimeFromExt(ext),
            sizeBytes: st.size,
            width: null,
            height: null,
            altText:
              relParts.length > 0
                ? `${relParts[relParts.length - 1].replace(/-/g, " ")} — ${humanTitle}`
                : humanTitle,
            caption: "",
            title: humanTitle,
            isFeatured: entry.name.includes("hero"),
            folder,
            uploadedBy: "system",
            createdAt: now,
            updatedAt: now,
          });
        } catch {
          // ignore unreadable file
        }
      }
    }
  }

  await walk(rootDir, []);
  return assets;
}

export async function discoverInitialMedia(): Promise<MediaAsset[]> {
  const publicImagesDir = path.join(process.cwd(), "public", "images");
  const uploadsDir = getUploadsDir();
  const [pubAssets, uploadAssets] = await Promise.all([
    walkImageFiles(publicImagesDir, "/images", "images"),
    walkImageFiles(uploadsDir, "/api/uploads", "uploads"),
  ]);
  const seenUrls = new Set<string>();
  const combined: MediaAsset[] = [];
  for (const asset of [...uploadAssets, ...pubAssets]) {
    if (!seenUrls.has(asset.url)) {
      seenUrls.add(asset.url);
      combined.push(asset);
    }
  }
  return combined;
}
