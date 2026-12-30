"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  CORRIDORS,
  PROPERTIES,
  type AvailabilityMode,
  type CorridorItem,
  type PropertyItem,
} from "@/data/flexettle";
import { PropertyPrice } from "@/components/CurrencyContext";

interface ServicePillarItem {
  label: string;
  href: string;
  description: ReactNode;
}

interface ServicePillar {
  icon: string;
  title: string;
  intro: ReactNode;
  items: ServicePillarItem[];
}

const HOME_SERVICE_PILLARS: ServicePillar[] = [
  {
    icon: "corporate_fare",
    title: "Corporate Leasing & Workspaces",
    intro: (
      <>
        Finding the right{" "}
        <strong className="font-semibold text-light-on-surface">
          workspace in Gurgaon
        </strong>{" "}
        directly impacts team productivity and brand image. Our{" "}
        <strong className="font-semibold text-light-on-surface">
          commercial leasing services Gurgaon
        </strong>{" "}
        help you secure Grade-A offices and flexible setups across Cyber City,
        Golf Course Road, Udyog Vihar, and Sohna Road.
      </>
    ),
    items: [
      {
        label: "Office Leasing and Workspace Advisory",
        href: "/services/corporate-office-leasing-workspace-advisory",
        description: (
          <>
            From bare-shell to warm-shell and fully fitted layouts, we negotiate
            favorable lease terms to secure the ideal{" "}
            <strong className="font-semibold text-light-on-surface">
              commercial space for rent in Gurgaon
            </strong>
            .
          </>
        ),
      },
      {
        label: "Managed Offices and Coworking",
        href: "/services/managed-offices-coworking",
        description: (
          <>
            Agile, plug-and-play{" "}
            <strong className="font-semibold text-light-on-surface">
              corporate workspaces Gurgaon
            </strong>{" "}
            designed for modern hybrid teams looking for zero upfront capital
            expenditure and flexible lock-in periods.
          </>
        ),
      },
    ],
  },
  {
    icon: "apartment",
    title: "Corporate Housing & Stays",
    intro: (
      <>
        Relocating executives and project teams need safe, comfortable, and
        well-connected residences near business hubs. Our{" "}
        <strong className="font-semibold text-light-on-surface">
          corporate leasing services Gurgaon
        </strong>{" "}
        extend seamlessly into residential real estate.
      </>
    ),
    items: [
      {
        label: "Apartment Leasing and Housing Advisory",
        href: "/services/corporate-apartment-leasing-housing-advisory",
        description:
          "Curated luxury condominiums, builder floors, and gated communities vetted for corporate expats and senior leadership.",
      },
      {
        label: "Serviced Apartments and Guesthouses",
        href: "/services/serviced-apartments-guesthouse",
        description:
          "Fully furnished, hotel-style short- and long-term stays offering housekeeping, security, and turnkey convenience for visiting corporate teams.",
      },
    ],
  },
  {
    icon: "architecture",
    title: "Turnkey Execution & Management",
    intro: (
      <>
        Beyond finding the right space, our{" "}
        <strong className="font-semibold text-light-on-surface">
          corporate office solutions Gurgaon
        </strong>{" "}
        handle the physical build-out and ongoing upkeep so you can focus on
        your core business.
      </>
    ),
    items: [
      {
        label: "Interior Construction Services",
        href: "/services/interior-construction-services",
        description:
          "End-to-end architectural design, civil work, MEP engineering, and fit-outs delivered on time and within budget.",
      },
      {
        label: "Furniture & Appliances on Rent",
        href: "/services/furniture-appliances-renting",
        description:
          "Cost-effective, modular office furniture and home appliance rental packages to keep your balance sheet asset-light.",
      },
      {
        label: "Property Management Services",
        href: "/services/property-management-services",
        description:
          "Dedicated facility upkeep, tenant coordination, lease renewal tracking, and preventive maintenance for hassle-free ownership.",
      },
    ],
  },
  {
    icon: "trending_up",
    title: "Capital Market & Investments",
    intro: (
      <>
        Our{" "}
        <strong className="font-semibold text-light-on-surface">
          corporate real estate advisory Gurgaon
        </strong>{" "}
        empowers high-net-worth individuals, family offices, and institutional
        investors to build resilient, high-yield portfolios.
      </>
    ),
    items: [
      {
        label: "Real Estate Investment & Monetization",
        href: "/services/real-estate-investments-monetization",
        description:
          "Strategic advisory on portfolio restructuring, asset valuation, and unlocking capital from existing real estate holdings.",
      },
      {
        label: "Pre-Leased Properties (Buy, Sell, Invest)",
        href: "/services/pre-leased-properties",
        description:
          "Secure steady, predictable rental yields with verified Grade-A commercial tenants on long-term lock-ins.",
      },
      {
        label: "Plots and Land (Buy, Sell, Invest)",
        href: "/services/invest-in-land-gurgaon-best-plots-to-invest-gurgaon",
        description:
          "Due-diligence-backed industrial, commercial, and residential land parcels in high-growth corridors across Gurgaon and NCR.",
      },
      {
        label: "Farms and Resorts (Buy, Sell, Invest)",
        href: "/services/farms-resorts-buy-sell",
        description:
          "Exclusive agricultural estates, weekend retreats, and hospitality assets offering lifestyle value alongside long-term capital appreciation.",
      },
    ],
  },
];

const EXPAT_DESK_SERVICES: {
  icon: string;
  title: string;
  href: string;
  description: ReactNode;
}[] = [
  {
    icon: "corporate_fare",
    title: "Office Leasing and Workspace Advisory",
    href: "/services/corporate-office-leasing-workspace-advisory",
    description: (
      <>
        Strategic site selection and lease negotiation tailored to the
        operational standards of Japanese and Korean enterprises seeking{" "}
        <strong className="font-semibold text-light-on-surface">
          commercial leasing advisory Gurgaon
        </strong>
        .
      </>
    ),
  },
  {
    icon: "workspaces",
    title: "Managed Offices and Coworking",
    href: "/services/managed-offices-coworking",
    description: (
      <>
        Ready-to-move-in{" "}
        <strong className="font-semibold text-light-on-surface">
          corporate office solutions Gurgaon
        </strong>{" "}
        for liaison offices, R&amp;D centers, and project teams entering the
        Indian market.
      </>
    ),
  },
  {
    icon: "apartment",
    title: "Apartment Leasing and Housing Advisory",
    href: "/services/corporate-apartment-leasing-housing-advisory",
    description:
      "Handpicked, secure residential communities along Golf Course Road and Golf Course Extension Road favored by Japanese and Korean expat families.",
  },
  {
    icon: "hotel",
    title: "Serviced Apartments and Guesthouses",
    href: "/services/serviced-apartments-guesthouse",
    description:
      "Tailored corporate stays featuring familiar amenities, reliable power backup, and proximity to international schools and Japanese/Korean dining hubs.",
  },
  {
    icon: "architecture",
    title: "Interior Construction Services",
    href: "/services/interior-construction-services",
    description:
      "Precision-engineered office and retail fit-outs built to global quality and safety benchmarks.",
  },
  {
    icon: "chair",
    title: "Furniture & Appliances on Rent",
    href: "/services/furniture-appliances-renting",
    description:
      "Flexible, high-quality furnishing packages ideal for fixed-term expat assignments and satellite offices.",
  },
  {
    icon: "trending_up",
    title: "Real Estate Investments Services",
    href: "/services/real-estate-investments-monetization",
    description:
      "Compliant cross-border and domestic investment advisory for East Asian corporates and individual investors.",
  },
  {
    icon: "manage_accounts",
    title: "Property Management Services",
    href: "/services/property-management-services",
    description:
      "Single-window facility and tenancy management ensuring peace of mind for both overseas landlords and expat tenants.",
  },
];

export function ExpatDesksSection() {
  return (
    <section
      id="expat-desks"
      className="bg-light-surface border-b border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-sm max-w-3xl">
          <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
            Specialized International Desks
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
            Specialized Property Agents for Japanese &amp; Korean Companies
            &amp; Individuals
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Gurgaon is the preferred Indian hub for leading East Asian
            conglomerates, automotive giants, and expat professionals. Our
            bilingual-friendly{" "}
            <strong className="font-semibold text-light-on-surface">
              corporate real estate advisory Gurgaon
            </strong>{" "}
            features a dedicated desk exclusively serving Japanese and Korean
            corporations, expats, and families. We understand your specific
            expectations around compliance, safety, Vaastu/layout preferences,
            and punctual execution.
          </p>
        </div>

        {/* Two-Column Side-by-Side Flagship Desk Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-stretch">
          {/* Japanese Corporate & Expat Desk */}
          <article className="bg-light-surface border border-light-outline-variant rounded-lg overflow-hidden flex flex-col justify-between h-full">
            <div>
              <div className="relative">
                <img
                  src="/images/japan-desk-apartment.webp"
                  alt="Minimalist executive serviced apartment tailored for Japanese expatriates in Gurugram"
                  width={800}
                  height={540}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-72 lg:h-80 object-cover"
                />
              </div>
              <div className="p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span
                    role="status"
                    className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container"
                  >
                    <span className="font-label text-label-md">
                      Japan Desk · 日系企業・駐在員向け
                    </span>
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    GURUGRAM · NCR
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    <Link
                      href="/services/property-agent-for-japanese"
                      className="hover:text-light-primary transition-colors duration-state-change"
                    >
                      Property Agent for Japanese
                    </Link>
                  </h3>
                  <p className="font-body text-body-sm text-light-primary font-medium">
                    柔軟性を備えた拠点開設と事業拡大 (Settle + Scale with
                    Flexibility)
                  </p>
                </div>

                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Institutional-grade commercial and residential solutions
                  tailored to Japanese business ethics, safety expectations, and
                  daily lifestyle standards.
                </p>

                <ul className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant">
                  <li className="flex items-start gap-2.5">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span className="font-body text-body-sm font-semibold text-light-on-surface">
                      Japanese Business Centre Gurugram
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span className="font-body text-body-sm font-semibold text-light-on-surface">
                      Japanese Residence &amp; Serviced Apartments
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span className="font-body text-body-sm font-semibold text-light-on-surface">
                      Key Hubs
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="px-gutter-lg lg:px-gutter-xl py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-gutter-md">
              <Link
                href="/services/property-agent-for-japanese"
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-light-primary-hover transition-colors duration-state-change"
              >
                <span>View Japanese Desk Details</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
              <a
                href="#contact"
                className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface"
              >
                Request Scouting
              </a>
            </div>
          </article>

          {/* Korean Corporate & Expat Desk */}
          <article className="bg-light-surface border border-light-outline-variant rounded-lg overflow-hidden flex flex-col justify-between h-full">
            <div>
              <div className="relative">
                <img
                  src="/images/korea-desk-workspace.webp"
                  alt="Executive corporate workspace tailored for Korean multinational teams in Gurugram"
                  width={800}
                  height={540}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-72 lg:h-80 object-cover"
                />
              </div>
              <div className="p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span
                    role="status"
                    className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container"
                  >
                    <span className="font-label text-label-md">
                      Korea Desk · 한국 기업·주재원 전담
                    </span>
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    GURUGRAM · NCR
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    <Link
                      href="/services/property-agent-for-koreans"
                      className="hover:text-light-primary transition-colors duration-state-change"
                    >
                      Property Agent for Koreans
                    </Link>
                  </h3>
                  <p className="font-body text-body-sm text-light-primary font-medium">
                    유연성을 바탕으로 한 정착 및 확장 (Settle + Scale with
                    Flexibility)
                  </p>
                </div>

                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Elite commercial and residential advisory for Korean MNCs,
                  startups, and expatriate families establishing operations in
                  Delhi NCR.
                </p>

                <ul className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant">
                  <li className="flex items-start gap-2.5">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span className="font-body text-body-sm font-semibold text-light-on-surface">
                      Korean Business Centre Gurugram
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span className="font-body text-body-sm font-semibold text-light-on-surface">
                      Korean Community Housing
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span className="font-body text-body-sm font-semibold text-light-on-surface">
                      Expat Onboarding
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="px-gutter-lg lg:px-gutter-xl py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-gutter-md">
              <Link
                href="/services/property-agent-for-koreans"
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-light-primary-hover transition-colors duration-state-change"
              >
                <span>View Korean Desk Details</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
              <a
                href="#contact"
                className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface"
              >
                Request Scouting
              </a>
            </div>
          </article>
        </div>

        {/* All 8 Specialized Services for Japanese & Korean Clients */}
        <div className="flex flex-col gap-gutter-md pt-gutter-sm">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              Dedicated Services for Japanese &amp; Korean Enterprises &amp;
              Expats
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/services/property-agent-for-japanese"
                className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:text-light-primary-hover"
              >
                <span>Japanese Desk</span>
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
              <span className="text-light-outline-variant" aria-hidden="true">
                |
              </span>
              <Link
                href="/services/property-agent-for-koreans"
                className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:text-light-primary-hover"
              >
                <span>Korean Desk</span>
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {EXPAT_DESK_SERVICES.map((service) => (
              <div
                key={service.title}
                className="bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary rounded-lg p-5 flex flex-col gap-2.5 transition-colors duration-state-change"
              >
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    {service.icon}
                  </span>
                </div>
                <h4 className="font-title text-title-md text-light-on-surface">
                  <Link
                    href={service.href}
                    className="hover:text-light-primary transition-colors duration-state-change"
                  >
                    {service.title}
                  </Link>
                </h4>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServicesDirectorySection() {
  return (
    <section
      id="services"
      className="bg-light-surface-container-low border-b border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm max-w-3xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Institutional Capabilities
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              End-to-End Corporate Real Estate Services
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              At Flexettle, we simplify property acquisition, workspace setup,
              and asset management under one roof. As a full-service{" "}
              <strong className="font-semibold text-light-on-surface">
                corporate leasing advisory Gurgaon
              </strong>
              , we guide businesses and investors through every stage of their
              real estate lifecycle with complete{" "}
              <strong className="font-semibold text-light-on-surface">
                corporate real estate services Gurgaon
              </strong>
              .
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-11 rounded bg-light-surface text-light-primary border border-light-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change shrink-0"
          >
            <span className="font-label text-label-lg">
              Explore All 13 Services
            </span>
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </Link>
        </div>

        <div
          id="services-grid"
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl"
        >
          {HOME_SERVICE_PILLARS.map((pillar) => (
            <article
              key={pillar.title}
              className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex items-start gap-gutter-md">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    {pillar.icon}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    {pillar.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                    {pillar.intro}
                  </p>
                </div>
              </div>

              <ul className="flex flex-col gap-3 pt-gutter-sm border-t border-light-outline-variant">
                {pillar.items.map((item, idx) => (
                  <li
                    key={item.label}
                    className={
                      idx < pillar.items.length - 1
                        ? "border-b border-light-outline-variant pb-3"
                        : ""
                    }
                  >
                    <Link
                      href={item.href}
                      className="group flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface group-hover:text-light-primary transition-colors duration-state-change">
                          {item.label}
                        </span>
                        <span
                          className="material-symbols-outlined text-[18px] text-light-primary shrink-0"
                          aria-hidden="true"
                        >
                          chevron_right
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {item.description}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const FEATURED_BY_MODE: Record<
  AvailabilityMode,
  { spotlight: string; side: string[] }
> = {
  rent: {
    spotlight: "dlf-park-place",
    side: ["dlf-cyber-city", "dlf-the-crest", "unitech-global-business-park"],
  },
  buy: {
    spotlight: "dlf-park-place",
    side: ["dlf-magnolias", "dlf-the-crest", "unitech-global-business-park"],
  },
  managed: {
    spotlight: "dlf-park-place",
    side: [
      "dlf-cyber-city",
      "unitech-global-business-park",
      "unitech-cyber-park",
    ],
  },
};

export function FeaturedPropertiesSection({
  properties = PROPERTIES,
  corridors = CORRIDORS,
}: {
  properties?: PropertyItem[];
  corridors?: CorridorItem[];
}) {
  const [filterMode, setFilterMode] = useState<AvailabilityMode>("rent");

  const modeConfig = FEATURED_BY_MODE[filterMode];
  const eligible = properties.filter((p) => p.availability.includes(filterMode));
  const pool = eligible.length > 0 ? eligible : properties;

  const featuredSpotlight =
    pool.find((p) => p.slug === modeConfig.spotlight) ?? pool[0];

  const preferredSide = modeConfig.side
    .map((slug) => pool.find((p) => p.slug === slug))
    .filter((p): p is PropertyItem => Boolean(p && p.slug !== featuredSpotlight?.slug));

  const fallbackSide = pool.filter(
    (p) =>
      p.slug !== featuredSpotlight?.slug &&
      !preferredSide.some((s) => s.slug === p.slug)
  );
  const visibleSide = [...preferredSide, ...fallbackSide].slice(0, 3);
  const homeCorridors = corridors.filter((c) => c.featuredOnHome && c.count > 0);

  const modeLabel =
    filterMode === "rent"
      ? "Rent"
      : filterMode === "buy"
        ? "Buy"
        : "Managed";

  return (
    <section
      id="properties"
      className="bg-light-surface-container-low border-b border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Verified Portfolio
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Featured Residences &amp; Commercial Hubs
            </h2>
          </div>
          <div
            role="group"
            aria-label="Filter properties by availability"
            className="inline-flex items-center gap-2 shrink-0"
          >
            {(["rent", "buy", "managed"] as const).map((mode) => {
              const active = filterMode === mode;
              const label =
                mode === "rent" ? "Rent" : mode === "buy" ? "Buy" : "Managed";
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilterMode(mode)}
                  className={
                    active
                      ? "px-4 py-2 rounded border border-light-primary bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change"
                      : "px-4 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary font-label text-label-lg transition-colors duration-state-change"
                  }
                >
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Flagship Property Spotlight + 3 Key Listings */}
        <div
          id="property-grid"
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch"
        >
          <article className="lg:col-span-6 bg-light-surface border border-light-outline-variant rounded-lg overflow-hidden flex flex-col justify-between">
            <div>
              <Link href={`/properties/${featuredSpotlight.slug}`} className="block">
                <img
                  src={featuredSpotlight.heroImage.src}
                  alt={featuredSpotlight.heroImage.alt}
                  width={800}
                  height={540}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-64 object-cover"
                />
              </Link>
              <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-light-primary uppercase">
                    {featuredSpotlight.type} · {featuredSpotlight.corridor}
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {modeLabel} · {featuredSpotlight.availabilityLabel}
                  </span>
                </div>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  <Link
                    href={`/properties/${featuredSpotlight.slug}`}
                    className="hover:text-light-primary transition-colors duration-state-change"
                  >
                    {featuredSpotlight.name}
                  </Link>
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {featuredSpotlight.shortDescription}
                </p>
              </div>
            </div>
            <div className="px-gutter-lg py-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
              <PropertyPrice property={featuredSpotlight} mode={filterMode} />
              <Link
                href={`/properties/${featuredSpotlight.slug}`}
                className="font-label text-label-lg text-light-primary hover:text-light-primary-hover shrink-0"
              >
                Request Floor Plans →
              </Link>
            </div>
          </article>

          <div className="lg:col-span-6 grid grid-cols-1 gap-gutter-md">
            {visibleSide.map((item) => (
              <Link
                key={`${filterMode}-${item.slug}`}
                href={`/properties/${item.slug}`}
                className="bg-light-surface border border-light-outline-variant hover:border-light-primary rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-primary uppercase">
                    {item.type} · {modeLabel}
                  </span>
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    {item.name}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {item.shortDescription}
                  </p>
                </div>
                <div className="shrink-0">
                  <PropertyPrice
                    property={item}
                    mode={filterMode}
                    align="right"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Search Properties by Location */}
        <div className="pt-gutter-md flex flex-col gap-gutter-md">
          <h3 className="font-headline text-headline-sm text-light-on-surface">
            Prime Gurugram Corridors
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {homeCorridors.map((corridor) => (
              <Link
                key={corridor.slug}
                href={`/properties?corridor=${corridor.slug}`}
                className="bg-light-surface border border-light-outline-variant rounded-lg p-5 flex items-center justify-between gap-4 hover:border-light-primary transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-title text-title-md text-light-on-surface">
                    {corridor.name}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {corridor.count} verified{" "}
                    {corridor.count === 1 ? "listing" : "listings"}
                  </span>
                </div>
                <span
                  className="material-symbols-outlined text-[20px] text-light-primary"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
