import { FEATURED_BLOG_POST, type FaqItem } from "@/data/flexettle";
import type { BlogPost, FaqSectionItem } from "@/lib/cmsTypes";

export const DEFAULT_BLOG_FAQS: FaqItem[] = [
  {
    question:
      "How does Flexettle assist corporates and investors in Gurugram and Delhi NCR?",
    answer:
      "Flexettle provides end-to-end corporate real estate advisory across Gurugram and Delhi NCR, covering Grade-A commercial office leasing, managed offices and coworking, executive expat housing, turnkey interiors, property management, and high-yield pre-leased investments.",
  },
  {
    question:
      "Does Flexettle support Japanese and Korean corporate teams relocating to Gurugram?",
    answer:
      "Yes. Flexettle operates dedicated Japanese and Korean advisory desks that manage compliant commercial site selection, lease negotiations, gated expat housing along Golf Course Road and Golf Course Extension Road, furniture rentals, and settling-in onboarding.",
  },
  {
    question:
      "How can we schedule a consultation or request current availability and rental benchmarks?",
    answer:
      "You can book a 15-minute advisory video call directly through the booking calendar below or reach our Gurugram advisory desk on WhatsApp at +91 98995 57876 for verified listings and current market benchmarks.",
  },
];

export const SEEDED_BLOG_FAQS_BY_SLUG: Record<string, FaqItem[]> = {
  [FEATURED_BLOG_POST.slug]: FEATURED_BLOG_POST.faqs,
  "premium-office-space-lease-gurgaon-mg-golf-course-extension": [
    {
      question:
        "How do MG Road, Golf Course Road, and Golf Course Extension compare for Grade-A office leases?",
      answer:
        "MG Road offers immediate Yellow Line Metro connectivity to South Delhi, Golf Course Road provides flagship Grade-A corporate addresses with Rapid Metro access, and Golf Course Extension Road delivers modern large-format LEED-certified floor plates at competitive rental economics.",
    },
    {
      question:
        "What lease terms are typical for Grade-A commercial offices along these corridors?",
      answer:
        "Conventional commercial leases generally carry a 3+3+3 year tenure with a 3-year lock-in and 15% escalation every three years, while managed offices offer flexible 1-to-3 year terms with zero upfront fit-out CapEx.",
    },
    {
      question:
        "Which compliance and technical checks should tenants complete before signing?",
      answer:
        "Tenants should verify commercial zoning, Occupation Certificate (OC), Fire NOC, 100% DG power backup capacity, HVAC operating hours, and transparent Common Area Maintenance (CAM) reconciliations.",
    },
  ],
  "how-office-design-boosts-employee-retention-productivity": [
    {
      question:
        "Which office design elements have the highest impact on employee retention in hybrid teams?",
      answer:
        "Acoustic zoning for focused work and calls, abundant natural daylight, ergonomic workstations, collaborative breakout zones, and reliable air quality filtration consistently rank highest for hybrid workforce satisfaction.",
    },
    {
      question:
        "Can startups and MNCs customize layouts inside a managed office without heavy CapEx?",
      answer:
        "Yes. In a turnkey managed office, the workspace partner funds custom partitioning, acoustic pods, executive boardrooms, and brand signage, amortizing the build-out into a single predictable monthly OpEx fee.",
    },
    {
      question:
        "How long does a turnkey corporate office interior fit-out take in Gurugram?",
      answer:
        "Depending on floor plate size and MEP complexity, warm-shell to move-in-ready turnkey fit-outs typically take 30 to 60 days from design sign-off to handover.",
    },
  ],
  "right-location-for-corporate-office-hubs-across-gurgaon": [
    {
      question:
        "Which Gurugram micro-market is best for multinational headquarters?",
      answer:
        "DLF Cyber City and Golf Course Road remain the top choices for Fortune 500 headquarters and East Asian MNCs due to Rapid Metro connectivity, IGI Airport proximity, and international hospitality ecosystems.",
    },
    {
      question:
        "When should a company consider Sector 44, MG Road, or Udyog Vihar instead of Cyber City?",
      answer:
        "Sector 44 and MG Road suit enterprises prioritizing Yellow Line Metro access and standalone institutional buildings, while Udyog Vihar is ideal for teams needing direct NH-48 highway frontage, faster airport commutes, and cost-efficient larger floors.",
    },
    {
      question:
        "How does commute and talent accessibility affect corporate location selection?",
      answer:
        "Mapping existing and target employee zip codes against Delhi Metro and Rapid Metro corridors directly lowers attrition and reduces daily corporate shuttle costs.",
    },
  ],
  "managed-office-vs-traditional-lease-for-business-in-gurgaon": [
    {
      question:
        "What is the primary financial difference between a managed office and a traditional commercial lease?",
      answer:
        "A traditional lease requires heavy upfront capital expenditure (CapEx) for interiors, HVAC, IT cabling, furniture, and 6-month security deposits, whereas a managed office converts all build-out and operational expenses into a single predictable monthly OpEx invoice.",
    },
    {
      question:
        "When does a traditional lease make more sense than a managed office?",
      answer:
        "Organizations with stable long-term headcount (5+ years), specialized infrastructure needs, and capital allocated for asset depreciation often prefer traditional bare-shell or warm-shell leases.",
    },
    {
      question:
        "Are managed offices completely private and brandable for enterprise teams?",
      answer:
        "Yes. Enterprise managed offices provide 100% exclusive, access-controlled floors with custom layouts, private meeting rooms, server rooms, and company branding.",
    },
  ],
  "checklist-for-large-corporate-office-space-leasing-gurgaon": [
    {
      question:
        "What critical clauses should enterprises negotiate for floors above 10,000 sq. ft.?",
      answer:
        "Key provisions include rent-free fit-out periods, Right of First Refusal (ROFR) on adjacent expansion bays, capped CAM escalations, transparent car parking ratios, and clear reinstatement terms at lease expiry.",
    },
    {
      question:
        "Why is due diligence on Fire NOC and building zoning essential before signing a Letter of Intent?",
      answer:
        "Confirming Occupation Certificates, Fire NOC validity, and IT/ITES vs commercial land-use approvals protects corporate tenants from operational shutdowns, insurance disputes, and compliance audit failures.",
    },
    {
      question:
        "How early should a large corporate begin scouting for a new Gurugram office?",
      answer:
        "For requirements exceeding 10,000 sq. ft., starting 6 to 9 months before lease expiry provides enough runway for shortlisting, legal negotiation, fit-out execution, and phased migration.",
    },
  ],
  "the-rise-of-flexible-workspaces-coworking-managed-offices-gurgaon": [
    {
      question:
        "Why are Global Capability Centres (GCCs) and Fortune 500s adopting flexible workspaces in Gurugram?",
      answer:
        "Flexible workspaces enable enterprises to launch regional hubs within weeks, avoid depreciating fit-out CapEx, and scale seat capacity up or down in line with project hiring cycles.",
    },
    {
      question:
        "Can flexible workspaces meet strict enterprise IT security and compliance standards?",
      answer:
        "Yes. Grade-A managed office floors offer dedicated VLANs, biometric access control, isolated server rooms, and compliance-verified building infrastructure.",
    },
    {
      question:
        "Which Gurugram corridors have the strongest inventory of Grade-A managed offices?",
      answer:
        "DLF Cyber City, Golf Course Road, MG Road, Sector 44, and Golf Course Extension Road offer the deepest inventory of enterprise-ready managed offices and coworking hubs.",
    },
  ],
  "gurgaon-office-leasing-market-growth-opportunities-emerging-hubs": [
    {
      question:
        "Which emerging commercial corridors in Gurugram are seeing the fastest institutional absorption?",
      answer:
        "Golf Course Extension Road (Sectors 58–65), Southern Peripheral Road (SPR), and Dwarka Expressway corridors are leading new Grade-A supply and corporate tenant absorption.",
    },
    {
      question:
        "What factors are driving commercial rental growth across Gurugram in 2026?",
      answer:
        "Strong demand from Global Capability Centres, East Asian manufacturing and technology multinationals, upgraded expressway connectivity, and preference for LEED-certified green towers are sustaining healthy occupancy and rent growth.",
    },
    {
      question:
        "How should investors evaluate emerging commercial hubs versus established CBDs?",
      answer:
        "Investors should balance entry pricing, developer track record, tenant credit profile, transit infrastructure timelines, and projected net rental yields across a 5-to-7 year holding horizon.",
    },
  ],
  "corporate-office-leasing-in-india-market-trends-growth-major-deals": [
    {
      question:
        "Why is Delhi NCR — and Gurugram in particular — a top destination for Global Capability Centres?",
      answer:
        "Gurugram combines deep engineering and management talent, international airport access, Grade-A corporate campuses, and established expatriate residential infrastructure for global multinationals.",
    },
    {
      question:
        "How are East Asian multinationals approaching India workspace expansion?",
      answer:
        "Japanese and Korean corporates increasingly start with plug-and-play managed offices or business centres for rapid market entry before scaling into custom-fitted Grade-A headquarters along Cyber City and Golf Course Road.",
    },
    {
      question:
        "What role does ESG and green building certification play in major corporate leases?",
      answer:
        "Most multinational tenants now mandate LEED Gold/Platinum or WELL-certified towers with energy-efficient HVAC, water recycling, and air filtration to meet global ESG commitments.",
    },
  ],
  "lease-space-coworking-centre-gurgaon": [
    {
      question:
        "How can commercial property owners monetize vacant floors through coworking or managed offices?",
      answer:
        "Owners can partner with Flexettle under a Transform → Manage → Market model—either via revenue-sharing, management contracts, or pre-leased turnkey setups—to convert idle space into recurring monthly cash flow.",
    },
    {
      question:
        "What minimum floor area works well for a coworking or business centre in Gurugram?",
      answer:
        "Standalone floors or contiguous wings starting from 5,000 sq. ft. up to 40,000+ sq. ft. near metro stations and major commercial corridors generally achieve the strongest occupancy and unit economics.",
    },
    {
      question:
        "Does Flexettle assist with interior transformation and tenant acquisition for owners?",
      answer:
        "Yes. Flexettle structures the full lifecycle—from space feasibility and turnkey fit-outs to corporate tenant sourcing, lease administration, and ongoing asset management.",
    },
  ],
};

export function resolveBlogFaqs(
  post: Pick<BlogPost, "slug" | "faqs">
): FaqSectionItem[] {
  const custom = (post.faqs ?? []).filter(
    (f) => f && f.question?.trim() && f.answer?.trim()
  );
  const source: FaqItem[] =
    custom.length > 0
      ? custom
      : SEEDED_BLOG_FAQS_BY_SLUG[post.slug] ?? DEFAULT_BLOG_FAQS;

  return source.map((item, idx) => ({
    id: `blog_faq_${idx + 1}`,
    question: item.question.trim(),
    answer: item.answer.trim(),
    bullets: item.bullets?.filter((b) => b.trim()),
  }));
}
