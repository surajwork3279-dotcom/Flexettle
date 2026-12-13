"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CORRIDORS,
  PROPERTIES,
  type AvailabilityMode,
  type CorridorItem,
  type PropertyItem,
} from "@/data/flexettle";
import { PropertyPrice } from "@/components/CurrencyContext";

type DeskTab = "japanese" | "korean";

const HOME_SERVICE_CARDS = [
  {
    extra: false,
    icon: "corporate_fare",
    title: "Workspaces & Managed Offices",
    items: [
      {
        label: "Corporate Office Leasing & Advisory",
        href: "/services/corporate-office-leasing-workspace-advisory",
      },
      {
        label: "Managed Offices & Coworking",
        href: "/services/managed-offices-coworking",
      },
      {
        label: "Interior Construction & Fit-Outs",
        href: "/services/interior-construction-services",
      },
      {
        label: "Office Agents for Japan & Korea",
        href: "/services/property-agent-for-japanese",
      },
    ],
  },
  {
    extra: false,
    icon: "apartment",
    title: "Corporate Housing & Relocation",
    items: [
      {
        label: "Corporate Apartment Leasing",
        href: "/services/corporate-apartment-leasing-housing-advisory",
      },
      {
        label: "Serviced Apartments & Guesthouses",
        href: "/services/serviced-apartments-guesthouse",
      },
      {
        label: "Furniture & Appliances Renting",
        href: "/services/furniture-appliances-renting",
      },
      {
        label: "Japanese & Korean Expat Housing",
        href: "/services/property-agent-for-koreans",
      },
    ],
  },
  {
    extra: false,
    icon: "trending_up",
    title: "Investments & Asset Management",
    items: [
      {
        label: "Real Estate Investments & Monetization",
        href: "/services/real-estate-investments-monetization",
      },
      {
        label: "Pre-Leased High-Yield Properties",
        href: "/services/pre-leased-properties",
      },
      {
        label: "Property & Tenancy Management",
        href: "/services/property-management-services",
      },
      {
        label: "Plots & Land Advisory",
        href: "/services/invest-in-land-gurgaon-best-plots-to-invest-gurgaon",
      },
      {
        label: "Farms & Resorts Buy & Sell",
        href: "/services/farms-resorts-buy-sell",
      },
    ],
  },
  {
    extra: true,
    icon: "public",
    title: "Property Agent for Japanese",
    items: [
      {
        label: "Office for Japanese Companies",
        href: "/services/property-agent-for-japanese",
      },
      {
        label: "Apartments for Japanese Expats",
        href: "/services/property-agent-for-japanese",
      },
      {
        label: "Japanese Business Centre Gurugram",
        href: "/services/property-agent-for-japanese",
      },
      {
        label: "Japanese Community Housing",
        href: "/services/property-agent-for-japanese",
      },
    ],
  },
  {
    extra: true,
    icon: "language",
    title: "Property Agent for Koreans",
    items: [
      {
        label: "Office for Korean Companies",
        href: "/services/property-agent-for-koreans",
      },
      {
        label: "Apartments for Korean Expats",
        href: "/services/property-agent-for-koreans",
      },
      {
        label: "Korean Business Centre Gurugram",
        href: "/services/property-agent-for-koreans",
      },
      {
        label: "FRRO & Community Onboarding",
        href: "/services/property-agent-for-koreans",
      },
    ],
  },
  {
    extra: true,
    icon: "hotel",
    title: "Serviced Apartments & Guesthouse",
    items: [
      {
        label: "GST-Billed Serviced Apartments",
        href: "/services/serviced-apartments-guesthouse",
      },
      {
        label: "Executive Corporate Guesthouses",
        href: "/services/serviced-apartments-guesthouse",
      },
      {
        label: "2/3 Room Hall Kitchen Units",
        href: "/services/serviced-apartments-guesthouse",
      },
      {
        label: "1 Room Sets & Studios",
        href: "/services/serviced-apartments-guesthouse",
      },
    ],
  },
  {
    extra: true,
    icon: "workspaces",
    title: "Managed Offices & Coworking",
    items: [
      {
        label: "Turnkey Managed Office Floors",
        href: "/services/managed-offices-coworking",
      },
      {
        label: "Coworking & Flexi Spaces",
        href: "/services/managed-offices-coworking",
      },
      {
        label: "Fixed Private Cabins",
        href: "/services/managed-offices-coworking",
      },
      {
        label: "Flexible Seats (Zero CapEx)",
        href: "/services/managed-offices-coworking",
      },
    ],
  },
  {
    extra: true,
    icon: "manage_accounts",
    title: "Property Management Services",
    items: [
      {
        label: "Tenancy & NRI Asset Management",
        href: "/services/property-management-services",
      },
      {
        label: "Maintenance & Repairs",
        href: "/services/property-management-services",
      },
      {
        label: "Utility Bills Management",
        href: "/services/property-management-services",
      },
      {
        label: "Legal Advisory & Hard/Soft Services",
        href: "/services/property-management-services",
      },
    ],
  },
  {
    extra: true,
    icon: "chair",
    title: "Furniture, Appliances & Interiors",
    items: [
      {
        label: "Living, Dining & Bedroom Rentals",
        href: "/services/furniture-appliances-renting",
      },
      {
        label: "Kitchen & Electric Appliances",
        href: "/services/furniture-appliances-renting",
      },
      {
        label: "Office Space & Home Interiors",
        href: "/services/interior-construction-services",
      },
      {
        label: "Turnkey Construction Projects",
        href: "/services/interior-construction-services",
      },
    ],
  },
];

export function ExpatDesksSection() {
  const [activeDesk, setActiveDesk] = useState<DeskTab>("japanese");

  const handleSelectDesk = (desk: DeskTab, shouldScroll = false) => {
    setActiveDesk(desk);
    if (shouldScroll) {
      const el = document.getElementById("desk-details");
      el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  return (
    <section
      id="expat-desks"
      className="bg-light-surface-container-low border-b border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Specialized International Desks
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Property Agents for Japanese &amp; Korean Corporates
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Bridging cultural expectations, strict corporate compliance, and
              local Indian leasing standards for incoming expatriates, SMEs, and
              multinational headquarters in Delhi NCR.
            </p>
          </div>
          <a
            href="#desk-details"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-light-primary-hover shrink-0"
          >
            <span>Compare Desk Capabilities &amp; FAQs</span>
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_downward
            </span>
          </a>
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
              <button
                type="button"
                onClick={() => handleSelectDesk("japanese", true)}
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-light-primary-hover transition-colors duration-state-change"
              >
                <span>View Japanese Desk Details</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </button>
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
              <button
                type="button"
                onClick={() => handleSelectDesk("korean", true)}
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-light-primary-hover transition-colors duration-state-change"
              >
                <span>View Korean Desk Details</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </button>
              <a
                href="#contact"
                className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface"
              >
                Request Scouting
              </a>
            </div>
          </article>
        </div>

        {/* Interactive Desk Deep-Dive Tabs */}
        <div
          id="desk-details"
          className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl"
        >
          <div>
            <div
              role="tablist"
              aria-label="Bilingual Expat Desk Details"
              className="flex flex-wrap items-center gap-gutter-xl border-b border-light-outline-variant"
            >
              <button
                type="button"
                role="tab"
                id="tab-japanese"
                aria-selected={activeDesk === "japanese"}
                aria-controls="panel-japanese"
                tabIndex={activeDesk === "japanese" ? 0 : -1}
                onClick={() => handleSelectDesk("japanese")}
                className={
                  activeDesk === "japanese"
                    ? "pb-3.5 border-b-2 border-light-primary text-light-primary font-label text-label-lg transition-colors duration-state-change"
                    : "pb-3.5 border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-label text-label-lg transition-colors duration-state-change"
                }
              >
                <span>Japanese Desk · 日系企業・駐在員向け</span>
              </button>
              <button
                type="button"
                role="tab"
                id="tab-korean"
                aria-selected={activeDesk === "korean"}
                aria-controls="panel-korean"
                tabIndex={activeDesk === "korean" ? 0 : -1}
                onClick={() => handleSelectDesk("korean")}
                className={
                  activeDesk === "korean"
                    ? "pb-3.5 border-b-2 border-light-primary text-light-primary font-label text-label-lg transition-colors duration-state-change"
                    : "pb-3.5 border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface font-label text-label-lg transition-colors duration-state-change"
                }
              >
                <span>Korean Desk · 한국 기업·주재원 전담</span>
              </button>
            </div>

            {activeDesk === "japanese" ? (
              <div
                role="tabpanel"
                id="panel-japanese"
                aria-labelledby="tab-japanese"
                tabIndex={0}
                className="pt-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl"
              >
                <div className="lg:col-span-5 flex flex-col gap-gutter-md">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Message for Japanese Corporate Clients
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                    こんにちは。私たちは2022年、「FLEXETTLE：ホスピタリティと不動産のパートナー」を設立しました。デリーNCR地域において、日系企業、駐在員、およびビジネスプロフェッショナルの皆様に、企業向け住宅・オフィスリース、物件管理、家具・家電レンタル、内装工事サービスを提供しています。
                  </p>
                  <div className="p-gutter-md bg-light-surface-container-low border border-light-outline-variant rounded-lg flex flex-col gap-2">
                    <span className="font-label text-label-md text-light-primary">
                      Specialized Japanese Scope
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      企業住宅とオフィス賃貸 · サービスアパートメント ·
                      マネージドオフィス · 不動産管理 · 家具・家電レンタル ·
                      内装工事サービス
                    </p>
                  </div>
                </div>
                <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="p-gutter-md border border-light-outline-variant rounded-lg flex flex-col gap-2">
                    <span className="font-title text-title-md text-light-on-surface">
                      Commercial Setup &amp; Compliance
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Rigorous commercial zoning checks, lease negotiations
                      tailored to Japanese corporate legal frameworks, and
                      fit-out supervision meeting Japanese safety standards.
                    </p>
                  </div>
                  <div className="p-gutter-md border border-light-outline-variant rounded-lg flex flex-col gap-2">
                    <span className="font-title text-title-md text-light-on-surface">
                      Expat Housing Standards
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Curated residences featuring multi-functional bidets, deep
                      bathtubs, advanced water purification, and high-efficiency
                      air purification units.
                    </p>
                  </div>
                  <div className="p-gutter-md border border-light-outline-variant rounded-lg flex flex-col gap-2">
                    <span className="font-title text-title-md text-light-on-surface">
                      Community &amp; School Access
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Placement near Japanese restaurants, supermarkets, golf
                      courses, and international school shuttle routes along
                      Golf Course Road &amp; Sohna Road.
                    </p>
                  </div>
                  <div className="p-gutter-md border border-light-outline-variant rounded-lg flex flex-col gap-2">
                    <span className="font-title text-title-md text-light-on-surface">
                      Single-Point Advisory
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Bridging communication between Japanese tenants and Indian
                      landlords from property scouting to lease registration and
                      ongoing maintenance.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div
                role="tabpanel"
                id="panel-korean"
                aria-labelledby="tab-korean"
                tabIndex={0}
                className="pt-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl"
              >
                <div className="lg:col-span-5 flex flex-col gap-gutter-md">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Message for Korean Corporate Clients
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                    안녕하세요. 저희는 2022년에 ‘FLEXETTLE: 귀하의 호스피탈리티
                    및 부동산 파트너’를 설립했습니다. 델리 NCR 지역에서 한국
                    기업, 한국 주재원, 그리고 사업가들을 대상으로 기업용 주택 및
                    사무실 임대, 자산 관리, 가구·가전 대여 및 인테리어 시공
                    서비스를 제공합니다.
                  </p>
                  <div className="p-gutter-md bg-light-surface-container-low border border-light-outline-variant rounded-lg flex flex-col gap-2">
                    <span className="font-label text-label-md text-light-primary">
                      Specialized Korean Scope
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      기업 주택 및 사무실 임대 · 서비스 아파트 · 관리형 사무실 ·
                      부동산 투자 · 자산 관리 · 가구 및 가전제품 임대 · 인테리어
                      건설
                    </p>
                  </div>
                </div>
                <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="p-gutter-md border border-light-outline-variant rounded-lg flex flex-col gap-2">
                    <span className="font-title text-title-md text-light-on-surface">
                      Korean Business Centre Hubs
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Off-market commercial sourcing, fire safety &amp; NOC
                      compliance audits, and consolidated tax-efficient
                      corporate billing for Korean enterprises.
                    </p>
                  </div>
                  <div className="p-gutter-md border border-light-outline-variant rounded-lg flex flex-col gap-2">
                    <span className="font-title text-title-md text-light-on-surface">
                      KoreaTown &amp; Community Living
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Executive placements in M3M Heights (Sector 65) and
                      Central Park near KoreaTown @ Foyer, Sector 43 Korean
                      Church, and Kim’s Mart.
                    </p>
                  </div>
                  <div className="p-gutter-md border border-light-outline-variant rounded-lg flex flex-col gap-2">
                    <span className="font-title text-title-md text-light-on-surface">
                      FRRO &amp; Legal Clarity
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Transparent expat-friendly lease agreements compliant with
                      Indian law and corporate policies, paired with swift FRRO
                      registration assistance.
                    </p>
                  </div>
                  <div className="p-gutter-md border border-light-outline-variant rounded-lg flex flex-col gap-2">
                    <span className="font-title text-title-md text-light-on-surface">
                      Turnkey Move-In Readiness
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      100% power backup, high-speed Wi-Fi setup, spacious
                      modular kitchens for Korean appliances, and flexible
                      furniture rental packages.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServicesDirectorySection() {
  const [expanded, setExpanded] = useState(false);

  const visibleCards = expanded
    ? HOME_SERVICE_CARDS
    : HOME_SERVICE_CARDS.filter((c) => !c.extra);

  return (
    <section
      id="services"
      className="bg-light-surface border-b border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              Institutional Capabilities
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              End-to-End Corporate Real Estate Services
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              From Grade-A office leasing and managed coworking to executive
              hospitality, turnkey interiors, and high-yield asset monetization
              across Gurugram and Delhi NCR.
            </p>
          </div>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls="services-grid"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-surface text-light-primary border border-light-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change shrink-0"
          >
            <span className="font-label text-label-lg">
              {expanded ? "Show Less Services" : "View All Services"}
            </span>
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              {expanded ? "expand_less" : "expand_more"}
            </span>
          </button>
        </div>

        <div
          id="services-grid"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl"
        >
          {visibleCards.map((card) => (
            <article
              key={card.title}
              className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-[22px]"
                  aria-hidden="true"
                >
                  {card.icon}
                </span>
              </div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                {card.title}
              </h3>
              <ul className="flex flex-col gap-2.5 text-body-sm text-light-on-surface-variant">
                {card.items.map((item, idx) => (
                  <li
                    key={item.label}
                    className={
                      idx < card.items.length - 1
                        ? "border-b border-light-outline-variant pb-2"
                        : ""
                    }
                  >
                    <Link
                      href={item.href}
                      className="flex items-center justify-between hover:text-light-primary transition-colors duration-state-change"
                    >
                      <span>{item.label}</span>
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        chevron_right
                      </span>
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
