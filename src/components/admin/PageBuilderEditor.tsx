"use client";

import { useState } from "react";
import type {
  BannerSectionData,
  CtaSectionData,
  FaqSectionData,
  LocationBlockSectionData,
  MediaAsset,
  PageSection,
  PageSectionType,
  RichTextSectionData,
  ServicesGridSectionData,
  TestimonialsSectionData,
  TextImageSectionData,
} from "@/lib/cmsTypes";
import { PageSectionsRenderer } from "@/components/sections/PageSectionsRenderer";
import { MediaPickerModal } from "./MediaPickerModal";
import { TipTapEditor } from "./TipTapEditor";

const SECTION_TEMPLATES: {
  type: PageSectionType;
  label: string;
  icon: string;
  desc: string;
}[] = [
  {
    type: "banner",
    label: "Banner (Hero)",
    icon: "view_carousel",
    desc: "Hero heading, subheading, CTAs, and optional visual media.",
  },
  {
    type: "text_image",
    label: "Text and Image",
    icon: "view_sidebar",
    desc: "Rich-text narrative paired with left or right image & caption.",
  },
  {
    type: "services_grid",
    label: "Services Grid",
    icon: "grid_view",
    desc: "Multi-column service cards with icons, bullets, and links.",
  },
  {
    type: "location_block",
    label: "Location Block",
    icon: "location_on",
    desc: "Gurugram corridor/hub cards with address, metrics & map link.",
  },
  {
    type: "testimonials",
    label: "Testimonials",
    icon: "format_quote",
    desc: "Global or custom client testimonials with arrow navigation.",
  },
  {
    type: "faq",
    label: "FAQ Accordion",
    icon: "quiz",
    desc: "Expandable Q&A block with optional FAQPage JSON-LD auto-output.",
  },
  {
    type: "cta",
    label: "CTA (Call to Action)",
    icon: "campaign",
    desc: "Action banner with buttons, WhatsApp, or live Cal.com booking.",
  },
  {
    type: "rich_text",
    label: "Rich Text / Editorial",
    icon: "article",
    desc: "Long-form headings, lists, links, blockquotes, and inline images.",
  },
];

function createSectionByType(type: PageSectionType): PageSection {
  const id = `sec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case "banner":
      return {
        id,
        type: "banner",
        visible: true,
        surface: "white",
        eyebrow: "Flexettle Corporate Advisory",
        headingLevel: "h1",
        heading: "Institutional Corporate Real Estate in Gurugram",
        subheading:
          "Grade-A offices, executive expat housing, and turnkey workspace solutions tailored to multinational teams.",
        alignment: "left",
        primaryCta: { label: "Schedule Consultation", href: "/#contact", variant: "primary" },
        secondaryCta: { label: "View Verified Properties", href: "/properties", variant: "secondary" },
        imageUrl: "/images/hero-cyber-city.webp",
        imageAlt: "Grade-A corporate commercial tower in Gurugram",
        imageCaption: "",
      } satisfies BannerSectionData;
    case "text_image":
      return {
        id,
        type: "text_image",
        visible: true,
        surface: "slate",
        eyebrow: "Advisory Perspective",
        heading: "End-to-End Workspace & Relocation Execution",
        bodyHtml:
          "<p>Flexettle manages property discovery, lease structuring, compliance checks, and move-in execution across Gurugram's prime corridors.</p><ul><li>Verified institutional inventory</li><li>Transparent lease benchmarks</li></ul>",
        mediaPosition: "right",
        imageUrl: "/images/korea-desk-workspace.webp",
        imageAlt: "Modern corporate office workspace in Gurugram",
        imageCaption: "",
      } satisfies TextImageSectionData;
    case "services_grid":
      return {
        id,
        type: "services_grid",
        visible: true,
        surface: "white",
        eyebrow: "Capabilities",
        heading: "Key Advisory Services",
        intro: "Modular corporate real estate capabilities built for scale.",
        cards: [
          {
            id: `card_${Date.now().toString(36)}`,
            icon: "corporate_fare",
            badge: "Commercial",
            title: "Corporate Office Leasing",
            description:
              "Grade-A offices across DLF Cyber City, Golf Course Road, and MG Road.",
            bullets: ["Warm-shell & fitted options", "Compliance & NOC checks"],
            ctaLabel: "Explore Service",
            ctaHref: "/services/corporate-office-leasing-workspace-advisory",
          },
        ],
      } satisfies ServicesGridSectionData;
    case "location_block":
      return {
        id,
        type: "location_block",
        visible: true,
        surface: "slate",
        eyebrow: "Prime Corridors",
        heading: "Featured Gurugram Hubs",
        intro: "Strategic commercial and residential clusters with metro connectivity.",
        locations: [
          {
            id: `loc_${Date.now().toString(36)}`,
            name: "DLF Cyber City",
            tagline: "Premier Multinational HQ Corridor",
            address: "DLF Phase 2 & 3, Gurugram, Haryana",
            metrics: ["Rapid Metro connected", "Grade-A LEED towers"],
            badges: ["Commercial", "Rent & Managed"],
            imageUrl: "/images/hero-cyber-city.webp",
            imageAlt: "DLF Cyber City Gurugram",
            ctaLabel: "View Property",
            ctaHref: "/properties/dlf-cyber-city",
          },
        ],
      } satisfies LocationBlockSectionData;
    case "testimonials":
      return {
        id,
        type: "testimonials",
        visible: true,
        surface: "white",
        eyebrow: "Client Stories",
        heading: "Trusted by Global Corporates",
        intro: "Hear from operations leaders and expatriate executives.",
        sourceMode: "global",
        items: [],
      } satisfies TestimonialsSectionData;
    case "faq":
      return {
        id,
        type: "faq",
        visible: true,
        surface: "slate",
        eyebrow: "Common Questions",
        heading: "Frequently Asked Questions",
        intro: "",
        sourceMode: "custom",
        autoEmitFaqSchema: true,
        items: [
          {
            id: `faq_${Date.now().toString(36)}`,
            question: "How quickly can Flexettle shortlist Grade-A office options in Gurugram?",
            answer:
              "We deliver a vetted shortlist with floor plans and lease benchmarks within 48 business hours of your discovery call.",
          },
        ],
      } satisfies FaqSectionData;
    case "cta":
      return {
        id,
        type: "cta",
        visible: true,
        surface: "white",
        eyebrow: "Get Started",
        heading: "Speak with Our Advisory Desk",
        description:
          "Book a 15-minute video call or connect directly via WhatsApp for verified availability.",
        primaryCta: { label: "Schedule Consultation", href: "/#contact", variant: "primary" },
        includeBookingEmbed: false,
        includeWhatsappButton: true,
      } satisfies CtaSectionData;
    case "rich_text":
      return {
        id,
        type: "rich_text",
        visible: true,
        surface: "white",
        eyebrow: "",
        heading: "Editorial Overview",
        bodyHtml: "<p>Write structured headings, lists, links, and insights here.</p>",
      } satisfies RichTextSectionData;
  }
}

interface PageBuilderEditorProps {
  sections: PageSection[];
  onChange: (next: PageSection[]) => void;
  canEdit: boolean;
}

export function PageBuilderEditor({
  sections,
  onChange,
  canEdit,
}: PageBuilderEditorProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(
    sections[0]?.id ?? null
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [mediaTarget, setMediaTarget] = useState<{
    onSelect: (asset: MediaAsset) => void;
  } | null>(null);

  const addSection = (type: PageSectionType) => {
    const created = createSectionByType(type);
    onChange([...sections, created]);
    setExpandedId(created.id);
    setDrawerOpen(false);
  };

  const updateSection = (id: string, nextSec: PageSection) => {
    onChange(sections.map((s) => (s.id === id ? nextSec : s)));
  };

  const moveSection = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  };

  const duplicateSection = (idx: number) => {
    const src = sections[idx];
    const cloned: PageSection = {
      ...JSON.parse(JSON.stringify(src)),
      id: `sec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    };
    const copy = [...sections];
    copy.splice(idx + 1, 0, cloned);
    onChange(copy);
    setExpandedId(cloned.id);
  };

  const deleteSection = (id: string) => {
    if (!window.confirm("Remove this section from the page?")) return;
    onChange(sections.filter((s) => s.id !== id));
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-headline text-title-lg text-light-on-surface">
            Visual Section Page Builder ({sections.length} section
            {sections.length === 1 ? "" : "s"})
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Drag sections or use Up/Down arrows to reorder. Zero coding required.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary font-label text-label-md"
          >
            <span className="material-symbols-outlined text-[16px]">
              visibility
            </span>
            <span>Live Preview</span>
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add Section</span>
            </button>
          )}
        </div>
      </div>

      {sections.length === 0 ? (
        <div className="rounded-lg border border-dashed border-light-outline-variant bg-light-surface p-8 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[32px] text-light-primary">
            dashboard_customize
          </span>
          <p className="font-body text-body-md text-light-on-surface-variant">
            No Page Builder sections added yet. Click &ldquo;Add Section&rdquo; to
            insert a Banner, Text &amp; Image, Services Grid, Location Block,
            Testimonials, FAQ, CTA, or Rich Text block.
          </p>
          {canEdit && (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
            >
              + Add Your First Section
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {sections.map((section, idx) => {
            const meta = SECTION_TEMPLATES.find((t) => t.type === section.type);
            const isOpen = expandedId === section.id;
            return (
              <div
                key={section.id}
                draggable={canEdit}
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => {
                  if (canEdit) e.preventDefault();
                }}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== idx) {
                    const copy = [...sections];
                    const [moved] = copy.splice(dragIndex, 1);
                    copy.splice(idx, 0, moved);
                    onChange(copy);
                  }
                  setDragIndex(null);
                }}
                className="rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden"
              >
                <div className="px-4 py-3 bg-light-surface-container-low border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : section.id)}
                    className="flex items-center gap-2.5 text-left min-w-0"
                  >
                    <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant cursor-grab">
                      drag_indicator
                    </span>
                    <span className="material-symbols-outlined text-[18px] text-light-primary">
                      {meta?.icon || "widgets"}
                    </span>
                    <span className="font-title text-body-sm text-light-on-surface">
                      {idx + 1}. {meta?.label || section.type}
                    </span>
                    {"heading" in section && section.heading && (
                      <span className="font-body text-body-sm text-light-on-surface-variant truncate max-w-[260px]">
                        — {section.heading}
                      </span>
                    )}
                    {!section.visible && (
                      <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">
                        Hidden
                      </span>
                    )}
                  </button>

                  {canEdit && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        title="Move Up"
                        className="w-8 h-8 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary disabled:opacity-40 inline-flex items-center justify-center"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          arrow_upward
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={idx === sections.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        title="Move Down"
                        className="w-8 h-8 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary disabled:opacity-40 inline-flex items-center justify-center"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          arrow_downward
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(section.id, {
                            ...section,
                            visible: !section.visible,
                          })
                        }
                        title={section.visible ? "Hide section" : "Show section"}
                        className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary font-label text-label-sm"
                      >
                        {section.visible ? "Visible" : "Hidden"}
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateSection(idx)}
                        className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface hover:border-light-primary font-label text-label-sm"
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSection(section.id)}
                        className="px-2.5 py-1 rounded border border-light-error/30 text-light-error hover:bg-light-error-container font-label text-label-sm"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                {isOpen && (
                  <div className="p-5 flex flex-col gap-4">
                    {/* Common Surface Selector */}
                    <div className="flex items-center gap-4">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Background Surface:
                      </span>
                      <select
                        disabled={!canEdit}
                        value={section.surface}
                        onChange={(e) =>
                          updateSection(section.id, {
                            ...section,
                            surface: e.target.value as "white" | "slate",
                          })
                        }
                        className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
                      >
                        <option value="white">White (#FFFFFF)</option>
                        <option value="slate">Soft Slate (#F8FAFC)</option>
                      </select>
                    </div>

                    {section.type === "banner" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm">Eyebrow</span>
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.eyebrow}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                eyebrow: e.target.value,
                              })
                            }
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <label className="flex flex-col gap-1">
                            <span className="font-label text-label-sm">
                              Heading Level
                            </span>
                            <select
                              disabled={!canEdit}
                              value={section.headingLevel}
                              onChange={(e) =>
                                updateSection(section.id, {
                                  ...section,
                                  headingLevel: e.target.value as "h1" | "h2",
                                })
                              }
                              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                            >
                              <option value="h1">H1 (Page Title)</option>
                              <option value="h2">H2 (Section Banner)</option>
                            </select>
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="font-label text-label-sm">
                              Alignment
                            </span>
                            <select
                              disabled={!canEdit}
                              value={section.alignment}
                              onChange={(e) =>
                                updateSection(section.id, {
                                  ...section,
                                  alignment: e.target.value as "left" | "center",
                                })
                              }
                              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                            >
                              <option value="left">Left</option>
                              <option value="center">Center</option>
                            </select>
                          </label>
                        </div>
                        <label className="flex flex-col gap-1 md:col-span-2">
                          <span className="font-label text-label-sm">Heading</span>
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.heading}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                heading: e.target.value,
                              })
                            }
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                        </label>
                        <label className="flex flex-col gap-1 md:col-span-2">
                          <span className="font-label text-label-sm">
                            Subheading
                          </span>
                          <textarea
                            rows={2}
                            disabled={!canEdit}
                            value={section.subheading}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                subheading: e.target.value,
                              })
                            }
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                        </label>
                        <div className="md:col-span-2 flex flex-col gap-2">
                          <span className="font-label text-label-sm">
                            Banner Image &amp; ALT Text
                          </span>
                          <div className="flex flex-wrap gap-2">
                            <input
                              type="text"
                              disabled={!canEdit}
                              value={section.imageUrl || ""}
                              onChange={(e) =>
                                updateSection(section.id, {
                                  ...section,
                                  imageUrl: e.target.value,
                                })
                              }
                              placeholder="/images/hero-cyber-city.webp"
                              className="flex-1 px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
                            />
                            <button
                              type="button"
                              disabled={!canEdit}
                              onClick={() =>
                                setMediaTarget({
                                  onSelect: (a) =>
                                    updateSection(section.id, {
                                      ...section,
                                      imageUrl: a.url,
                                      imageAlt: a.altText || section.imageAlt,
                                      imageCaption: a.caption || section.imageCaption,
                                    }),
                                })
                              }
                              className="px-3 py-2 rounded border border-light-primary text-light-primary font-label text-label-sm"
                            >
                              Media Library
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              disabled={!canEdit}
                              value={section.imageAlt || ""}
                              onChange={(e) =>
                                updateSection(section.id, {
                                  ...section,
                                  imageAlt: e.target.value,
                                })
                              }
                              placeholder="Image ALT text (required for SEO)"
                              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                            />
                            <input
                              type="text"
                              disabled={!canEdit}
                              value={section.imageCaption || ""}
                              onChange={(e) =>
                                updateSection(section.id, {
                                  ...section,
                                  imageCaption: e.target.value,
                                })
                              }
                              placeholder="Optional image caption"
                              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {section.type === "text_image" && (
                      <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.eyebrow}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                eyebrow: e.target.value,
                              })
                            }
                            placeholder="Eyebrow"
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.heading}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                heading: e.target.value,
                              })
                            }
                            placeholder="Heading"
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                          <select
                            disabled={!canEdit}
                            value={section.mediaPosition}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                mediaPosition: e.target.value as "left" | "right",
                              })
                            }
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          >
                            <option value="right">Image on Right</option>
                            <option value="left">Image on Left</option>
                          </select>
                        </div>
                        <TipTapEditor
                          value={section.bodyHtml}
                          onChange={(html) =>
                            updateSection(section.id, { ...section, bodyHtml: html })
                          }
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div className="flex gap-2 sm:col-span-2">
                            <input
                              type="text"
                              disabled={!canEdit}
                              value={section.imageUrl}
                              onChange={(e) =>
                                updateSection(section.id, {
                                  ...section,
                                  imageUrl: e.target.value,
                                })
                              }
                              placeholder="Image URL"
                              className="flex-1 px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
                            />
                            <button
                              type="button"
                              disabled={!canEdit}
                              onClick={() =>
                                setMediaTarget({
                                  onSelect: (a) =>
                                    updateSection(section.id, {
                                      ...section,
                                      imageUrl: a.url,
                                      imageAlt: a.altText || section.imageAlt,
                                      imageCaption: a.caption || section.imageCaption,
                                    }),
                                })
                              }
                              className="px-3 py-2 rounded border border-light-primary text-light-primary font-label text-label-sm"
                            >
                              Pick
                            </button>
                          </div>
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.imageAlt}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                imageAlt: e.target.value,
                              })
                            }
                            placeholder="ALT text"
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                        </div>
                      </div>
                    )}

                    {section.type === "services_grid" && (
                      <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.eyebrow}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                eyebrow: e.target.value,
                              })
                            }
                            placeholder="Eyebrow"
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.heading}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                heading: e.target.value,
                              })
                            }
                            placeholder="Section Heading"
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          {section.cards.map((card, cIdx) => (
                            <div
                              key={card.id}
                              className="p-3 rounded-md border border-light-outline-variant bg-light-surface-container-low grid grid-cols-1 md:grid-cols-3 gap-2"
                            >
                              <input
                                type="text"
                                disabled={!canEdit}
                                value={card.title}
                                onChange={(e) => {
                                  const next = [...section.cards];
                                  next[cIdx] = { ...card, title: e.target.value };
                                  updateSection(section.id, { ...section, cards: next });
                                }}
                                placeholder="Card Title"
                                className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                              />
                              <input
                                type="text"
                                disabled={!canEdit}
                                value={card.icon}
                                onChange={(e) => {
                                  const next = [...section.cards];
                                  next[cIdx] = { ...card, icon: e.target.value };
                                  updateSection(section.id, { ...section, cards: next });
                                }}
                                placeholder="Material Icon (e.g. apartment)"
                                className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm font-mono"
                              />
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  disabled={!canEdit}
                                  value={card.ctaHref || ""}
                                  onChange={(e) => {
                                    const next = [...section.cards];
                                    next[cIdx] = { ...card, ctaHref: e.target.value };
                                    updateSection(section.id, { ...section, cards: next });
                                  }}
                                  placeholder="Link URL"
                                  className="flex-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm font-mono"
                                />
                                {canEdit && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSection(section.id, {
                                        ...section,
                                        cards: section.cards.filter(
                                          (x) => x.id !== card.id
                                        ),
                                      })
                                    }
                                    className="px-2 py-1 rounded text-light-error hover:bg-light-error-container text-label-sm"
                                  >
                                    ×
                                  </button>
                                )}
                              </div>
                              <textarea
                                rows={2}
                                disabled={!canEdit}
                                value={card.description}
                                onChange={(e) => {
                                  const next = [...section.cards];
                                  next[cIdx] = {
                                    ...card,
                                    description: e.target.value,
                                  };
                                  updateSection(section.id, { ...section, cards: next });
                                }}
                                placeholder="Description"
                                className="md:col-span-3 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                              />
                            </div>
                          ))}
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(section.id, {
                                  ...section,
                                  cards: [
                                    ...section.cards,
                                    {
                                      id: `card_${Date.now().toString(36)}`,
                                      icon: "check_circle",
                                      title: "New Service Card",
                                      description: "Service details...",
                                      bullets: [],
                                      ctaLabel: "Learn More",
                                      ctaHref: "/services",
                                    },
                                  ],
                                })
                              }
                              className="w-fit px-3 py-1.5 rounded border border-light-primary text-light-primary font-label text-label-sm"
                            >
                              + Add Card
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {section.type === "location_block" && (
                      <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.eyebrow}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                eyebrow: e.target.value,
                              })
                            }
                            placeholder="Eyebrow"
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.heading}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                heading: e.target.value,
                              })
                            }
                            placeholder="Section Heading"
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                        </div>
                        {section.locations.map((loc, lIdx) => (
                          <div
                            key={loc.id}
                            className="p-3 rounded-md border border-light-outline-variant bg-light-surface-container-low grid grid-cols-1 md:grid-cols-2 gap-2"
                          >
                            <input
                              type="text"
                              disabled={!canEdit}
                              value={loc.name}
                              onChange={(e) => {
                                const next = [...section.locations];
                                next[lIdx] = { ...loc, name: e.target.value };
                                updateSection(section.id, {
                                  ...section,
                                  locations: next,
                                });
                              }}
                              placeholder="Location Name"
                              className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                            />
                            <input
                              type="text"
                              disabled={!canEdit}
                              value={loc.address}
                              onChange={(e) => {
                                const next = [...section.locations];
                                next[lIdx] = { ...loc, address: e.target.value };
                                updateSection(section.id, {
                                  ...section,
                                  locations: next,
                                });
                              }}
                              placeholder="Full Address"
                              className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                            />
                            <div className="flex gap-2">
                              <input
                                type="text"
                                disabled={!canEdit}
                                value={loc.imageUrl || ""}
                                onChange={(e) => {
                                  const next = [...section.locations];
                                  next[lIdx] = { ...loc, imageUrl: e.target.value };
                                  updateSection(section.id, {
                                    ...section,
                                    locations: next,
                                  });
                                }}
                                placeholder="Image URL"
                                className="flex-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm font-mono"
                              />
                              <button
                                type="button"
                                disabled={!canEdit}
                                onClick={() =>
                                  setMediaTarget({
                                    onSelect: (a) => {
                                      const next = [...section.locations];
                                      next[lIdx] = {
                                        ...loc,
                                        imageUrl: a.url,
                                        imageAlt: a.altText || loc.imageAlt,
                                      };
                                      updateSection(section.id, {
                                        ...section,
                                        locations: next,
                                      });
                                    },
                                  })
                                }
                                className="px-2.5 py-1 rounded border border-light-primary text-light-primary text-label-sm"
                              >
                                Pick
                              </button>
                            </div>
                            <input
                              type="text"
                              disabled={!canEdit}
                              value={loc.imageAlt || ""}
                              onChange={(e) => {
                                const next = [...section.locations];
                                next[lIdx] = { ...loc, imageAlt: e.target.value };
                                updateSection(section.id, {
                                  ...section,
                                  locations: next,
                                });
                              }}
                              placeholder="Image ALT text"
                              className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                            />
                          </div>
                        ))}
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() =>
                              updateSection(section.id, {
                                ...section,
                                locations: [
                                  ...section.locations,
                                  {
                                    id: `loc_${Date.now().toString(36)}`,
                                    name: "New Gurugram Hub",
                                    tagline: "Grade-A Corridor",
                                    address: "Gurugram, Haryana",
                                    metrics: [],
                                    badges: ["Verified"],
                                  },
                                ],
                              })
                            }
                            className="w-fit px-3 py-1.5 rounded border border-light-primary text-light-primary font-label text-label-sm"
                          >
                            + Add Location
                          </button>
                        )}
                      </div>
                    )}

                    {section.type === "testimonials" && (
                      <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.eyebrow}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                eyebrow: e.target.value,
                              })
                            }
                            placeholder="Eyebrow"
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.heading}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                heading: e.target.value,
                              })
                            }
                            placeholder="Heading"
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                          <select
                            disabled={!canEdit}
                            value={section.sourceMode}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                sourceMode: e.target.value as "global" | "custom",
                              })
                            }
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          >
                            <option value="global">Use Global Testimonials</option>
                            <option value="custom">Custom Section Testimonials</option>
                          </select>
                        </div>
                        {section.sourceMode === "custom" && (
                          <div className="flex flex-col gap-2">
                            {section.items.map((t, tIdx) => (
                              <div
                                key={t.id}
                                className="p-3 rounded-md border border-light-outline-variant bg-light-surface-container-low grid grid-cols-1 md:grid-cols-2 gap-2"
                              >
                                <input
                                  type="text"
                                  disabled={!canEdit}
                                  value={t.name}
                                  onChange={(e) => {
                                    const next = [...section.items];
                                    next[tIdx] = { ...t, name: e.target.value };
                                    updateSection(section.id, { ...section, items: next });
                                  }}
                                  placeholder="Author Name"
                                  className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                                />
                                <input
                                  type="text"
                                  disabled={!canEdit}
                                  value={t.role}
                                  onChange={(e) => {
                                    const next = [...section.items];
                                    next[tIdx] = { ...t, role: e.target.value };
                                    updateSection(section.id, { ...section, items: next });
                                  }}
                                  placeholder="Role & Company"
                                  className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                                />
                                <textarea
                                  rows={2}
                                  disabled={!canEdit}
                                  value={t.quote}
                                  onChange={(e) => {
                                    const next = [...section.items];
                                    next[tIdx] = { ...t, quote: e.target.value };
                                    updateSection(section.id, { ...section, items: next });
                                  }}
                                  placeholder="Client quote..."
                                  className="md:col-span-2 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                                />
                              </div>
                            ))}
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSection(section.id, {
                                    ...section,
                                    items: [
                                      ...section.items,
                                      {
                                        id: `t_${Date.now().toString(36)}`,
                                        initials: "CL",
                                        name: "Client Name",
                                        role: "Director · Enterprise",
                                        location: "Gurugram",
                                        tag: "Corporate",
                                        quote: "Excellent advisory support.",
                                        rating: 5,
                                      },
                                    ],
                                  })
                                }
                                className="w-fit px-3 py-1.5 rounded border border-light-primary text-light-primary font-label text-label-sm"
                              >
                                + Add Testimonial
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {section.type === "faq" && (
                      <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={section.heading}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                heading: e.target.value,
                              })
                            }
                            placeholder="FAQ Heading"
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          />
                          <select
                            disabled={!canEdit}
                            value={section.sourceMode}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                sourceMode: e.target.value as "global" | "custom",
                              })
                            }
                            className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                          >
                            <option value="custom">Custom Section FAQs</option>
                            <option value="global">Use Global FAQs</option>
                          </select>
                          <label className="inline-flex items-center gap-2 font-body text-body-sm">
                            <input
                              type="checkbox"
                              disabled={!canEdit}
                              checked={section.autoEmitFaqSchema}
                              onChange={(e) =>
                                updateSection(section.id, {
                                  ...section,
                                  autoEmitFaqSchema: e.target.checked,
                                })
                              }
                            />
                            <span>Auto-emit FAQPage JSON-LD</span>
                          </label>
                        </div>
                        {section.sourceMode === "custom" && (
                          <div className="flex flex-col gap-2">
                            {section.items.map((faq, fIdx) => (
                              <div
                                key={faq.id}
                                className="p-3 rounded-md border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-2"
                              >
                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    disabled={!canEdit}
                                    value={faq.question}
                                    onChange={(e) => {
                                      const next = [...section.items];
                                      next[fIdx] = {
                                        ...faq,
                                        question: e.target.value,
                                      };
                                      updateSection(section.id, {
                                        ...section,
                                        items: next,
                                      });
                                    }}
                                    placeholder="Question"
                                    className="flex-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                                  />
                                  {canEdit && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateSection(section.id, {
                                          ...section,
                                          items: section.items.filter(
                                            (x) => x.id !== faq.id
                                          ),
                                        })
                                      }
                                      className="px-2 py-1 rounded text-light-error hover:bg-light-error-container text-label-sm"
                                    >
                                      ×
                                    </button>
                                  )}
                                </div>
                                <textarea
                                  rows={2}
                                  disabled={!canEdit}
                                  value={faq.answer}
                                  onChange={(e) => {
                                    const next = [...section.items];
                                    next[fIdx] = { ...faq, answer: e.target.value };
                                    updateSection(section.id, {
                                      ...section,
                                      items: next,
                                    });
                                  }}
                                  placeholder="Answer"
                                  className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                                />
                              </div>
                            ))}
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSection(section.id, {
                                    ...section,
                                    items: [
                                      ...section.items,
                                      {
                                        id: `faq_${Date.now().toString(36)}`,
                                        question: "New FAQ question?",
                                        answer: "Clear advisory answer.",
                                      },
                                    ],
                                  })
                                }
                                className="w-fit px-3 py-1.5 rounded border border-light-primary text-light-primary font-label text-label-sm"
                              >
                                + Add FAQ Item
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {section.type === "cta" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={section.eyebrow}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              eyebrow: e.target.value,
                            })
                          }
                          placeholder="Eyebrow"
                          className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                        />
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={section.heading}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              heading: e.target.value,
                            })
                          }
                          placeholder="CTA Heading"
                          className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                        />
                        <textarea
                          rows={2}
                          disabled={!canEdit}
                          value={section.description}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              description: e.target.value,
                            })
                          }
                          placeholder="Supporting copy"
                          className="md:col-span-2 px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                        />
                        <label className="inline-flex items-center gap-2 text-body-sm">
                          <input
                            type="checkbox"
                            disabled={!canEdit}
                            checked={Boolean(section.includeWhatsappButton)}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                includeWhatsappButton: e.target.checked,
                              })
                            }
                          />
                          <span>Show WhatsApp CTA button</span>
                        </label>
                        <label className="inline-flex items-center gap-2 text-body-sm">
                          <input
                            type="checkbox"
                            disabled={!canEdit}
                            checked={Boolean(section.includeBookingEmbed)}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                includeBookingEmbed: e.target.checked,
                              })
                            }
                          />
                          <span>Embed Cal.com 15-min video call calendar</span>
                        </label>
                      </div>
                    )}

                    {section.type === "rich_text" && (
                      <div className="flex flex-col gap-3">
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={section.heading || ""}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              heading: e.target.value,
                            })
                          }
                          placeholder="Optional section heading"
                          className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                        />
                        <TipTapEditor
                          value={section.bodyHtml}
                          onChange={(html) =>
                            updateSection(section.id, { ...section, bodyHtml: html })
                          }
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Section Modal */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-2xl w-full p-6 flex flex-col gap-4 shadow-ambient">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-title-lg text-light-on-surface">
                Add Page Builder Section
              </h3>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="w-9 h-9 rounded border border-light-outline-variant inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">
                  close
                </span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SECTION_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.type}
                  type="button"
                  onClick={() => addSection(tpl.type)}
                  className="text-left p-4 rounded-lg border border-light-outline-variant hover:border-light-primary bg-light-surface hover:bg-light-surface-container-low flex items-start gap-3 transition-colors"
                >
                  <div className="w-10 h-10 rounded bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">
                      {tpl.icon}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-body-sm text-light-on-surface">
                      {tpl.label}
                    </span>
                    <span className="font-body text-[12px] text-light-on-surface-variant">
                      {tpl.desc}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Live Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/60 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewOpen(false);
          }}
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-6xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-ambient">
            <div className="px-5 py-3 border-b border-light-outline-variant flex items-center justify-between">
              <span className="font-headline text-title-md text-light-on-surface">
                Live Page Builder Preview
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-sm"
              >
                Close Preview
              </button>
            </div>
            <div className="overflow-y-auto flex-1">
              <PageSectionsRenderer sections={sections} />
            </div>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        onSelect={(asset) => mediaTarget?.onSelect(asset)}
      />
    </div>
  );
}
