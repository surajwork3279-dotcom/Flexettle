"use client";

import { useEffect, useState } from "react";
import type {
  FaqSectionItem,
  InquiryRecord,
  PermissionCapability,
  SettingsKey,
  SiteSettingsBundle,
  TestimonialItem,
} from "@/lib/cmsTypes";
import { MediaPickerModal } from "./MediaPickerModal";

export function AdminSettingsManager({
  capabilities,
}: {
  capabilities: Set<PermissionCapability>;
}) {
  const [tab, setTab] = useState<
    "general" | "navigation" | "footer" | "testimonials" | "faqs" | "inquiries"
  >("general");
  const [settings, setSettings] = useState<SiteSettingsBundle | null>(null);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [ogPickerOpen, setOgPickerOpen] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const canWriteGlobal = capabilities.has("settings.write_global");
  const canWriteContent = capabilities.has("settings.write_content");

  const load = async () => {
    const [sRes, iRes] = await Promise.all([
      fetch("/api/admin/settings", { cache: "no-store" }),
      fetch("/api/admin/inquiries", { cache: "no-store" }),
    ]);
    if (sRes.ok) {
      const j = (await sRes.json()) as { settings?: SiteSettingsBundle };
      if (j.settings) setSettings(j.settings);
    }
    if (iRes.ok) {
      const j = (await iRes.json()) as { inquiries?: InquiryRecord[] };
      setInquiries(j.inquiries || []);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (!settings) {
    return (
      <p className="text-body-sm text-light-on-surface-variant">
        Loading website settings...
      </p>
    );
  }

  const saveKey = async <K extends SettingsKey>(
    key: K,
    value: SiteSettingsBundle[K]
  ) => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      const j = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !j.ok) throw new Error(j.error || "Failed to save.");
      setMsg({ type: "ok", text: `Saved "${key}" settings live!` });
    } catch (e) {
      setMsg({
        type: "err",
        text: e instanceof Error ? e.message : "Save failed.",
      });
    } finally {
      setSaving(false);
    }
  };

  const g = settings.site_global;
  const nav = settings.navigation;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Website Settings
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Manage global brand details, Header/Footer navigation, reusable
          Testimonials &amp; FAQs, and Partner/Booking inquiries.
        </p>
      </div>

      {msg && (
        <div
          className={`px-4 py-2.5 rounded-md text-body-sm ${
            msg.type === "ok"
              ? "bg-light-primary-container text-light-on-primary-container"
              : "bg-light-error-container text-light-on-error-container"
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="flex flex-wrap gap-1 border-b border-light-outline-variant">
        {(
          [
            ["general", "General & Global"],
            ["navigation", "Header & Nav"],
            ["footer", "Footer & Ecosystem"],
            ["testimonials", `Testimonials (${settings.global_testimonials.length})`],
            ["faqs", `Global FAQs (${settings.global_faqs.length})`],
            ["inquiries", `Inquiries (${inquiries.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2.5 font-label text-label-md border-b-2 ${
              tab === id
                ? "border-light-primary text-light-primary"
                : "border-transparent text-light-on-surface-variant"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* GENERAL */}
      {tab === "general" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Brand Name</span>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={g.brandName}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    site_global: { ...g, brandName: e.target.value },
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Tagline / Subtitle</span>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={g.tagline}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    site_global: { ...g, tagline: e.target.value },
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Canonical Site URL</span>
              <input
                type="url"
                disabled={!canWriteGlobal}
                value={g.siteUrl}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    site_global: { ...g, siteUrl: e.target.value },
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">
                WhatsApp Phone Display
              </span>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={g.phoneDisplay}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    site_global: { ...g, phoneDisplay: e.target.value },
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
              />
            </label>
            <div className="md:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm">
                Default Fallback OG Image
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={!canWriteGlobal}
                  value={g.defaultOgImage}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      site_global: { ...g, defaultOgImage: e.target.value },
                    })
                  }
                  className="flex-1 px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
                />
                {canWriteGlobal && (
                  <button
                    type="button"
                    onClick={() => setOgPickerOpen(true)}
                    className="px-3 py-2 rounded border border-light-primary text-light-primary font-label text-label-sm"
                  >
                    Media Library
                  </button>
                )}
              </div>
            </div>
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="font-label text-label-sm">Corporate Office</span>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={g.corporateOffice}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    site_global: { ...g, corporateOffice: e.target.value },
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="font-label text-label-sm">Registered Office</span>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={g.registeredOffice}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    site_global: { ...g, registeredOffice: e.target.value },
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </label>
          </div>
          {canWriteGlobal && (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveKey("site_global", g)}
                className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                {saving ? "Saving..." : "Save Global Details"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* HEADER & NAV */}
      {tab === "navigation" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
          <h3 className="font-headline text-title-md">Header Navigation Items</h3>
          <div className="flex flex-col gap-2">
            {nav.headerLinks.map((item, idx) => (
              <div
                key={item.id}
                className="p-3 rounded-md border border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center gap-2"
              >
                <input
                  type="checkbox"
                  disabled={!canWriteGlobal}
                  checked={item.enabled}
                  onChange={(e) => {
                    const next = [...nav.headerLinks];
                    next[idx] = { ...item, enabled: e.target.checked };
                    setSettings({
                      ...settings,
                      navigation: { ...nav, headerLinks: next },
                    });
                  }}
                />
                <input
                  type="text"
                  disabled={!canWriteGlobal}
                  value={item.label}
                  onChange={(e) => {
                    const next = [...nav.headerLinks];
                    next[idx] = { ...item, label: e.target.value };
                    setSettings({
                      ...settings,
                      navigation: { ...nav, headerLinks: next },
                    });
                  }}
                  className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                />
                <input
                  type="text"
                  disabled={!canWriteGlobal}
                  value={item.href}
                  onChange={(e) => {
                    const next = [...nav.headerLinks];
                    next[idx] = { ...item, href: e.target.value };
                    setSettings({
                      ...settings,
                      navigation: { ...nav, headerLinks: next },
                    });
                  }}
                  className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm font-mono"
                />
                {canWriteGlobal && (
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        navigation: {
                          ...nav,
                          headerLinks: nav.headerLinks.filter(
                            (x) => x.id !== item.id
                          ),
                        },
                      })
                    }
                    className="px-2 py-1 text-light-error text-label-sm"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-light-outline-variant">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Header CTA Label</span>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={nav.headerCtaLabel}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    navigation: { ...nav, headerCtaLabel: e.target.value },
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Mobile CTA Label</span>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={nav.headerCtaMobileLabel}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    navigation: {
                      ...nav,
                      headerCtaMobileLabel: e.target.value,
                    },
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">CTA Target URL</span>
              <input
                type="text"
                disabled={!canWriteGlobal}
                value={nav.headerCtaHref}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    navigation: { ...nav, headerCtaHref: e.target.value },
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
              />
            </label>
          </div>

          {canWriteGlobal && (
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    navigation: {
                      ...nav,
                      headerLinks: [
                        ...nav.headerLinks,
                        {
                          id: `nav_${Date.now().toString(36)}`,
                          label: "New Link",
                          href: "/contact",
                          enabled: true,
                        },
                      ],
                    },
                  })
                }
                className="px-3.5 py-2 rounded border border-light-primary text-light-primary font-label text-label-sm"
              >
                + Add Nav Link
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveKey("navigation", nav)}
                className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Save Header Navigation
              </button>
            </div>
          )}
        </div>
      )}

      {/* FOOTER & ECOSYSTEM */}
      {tab === "footer" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Footer Copyright</span>
            <input
              type="text"
              disabled={!canWriteGlobal}
              value={nav.footerCopyright}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  navigation: { ...nav, footerCopyright: e.target.value },
                })
              }
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {nav.footerColumns.map((col, cIdx) => (
              <div
                key={col.id}
                className="p-3.5 rounded-md border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-2"
              >
                <input
                  type="text"
                  disabled={!canWriteGlobal}
                  value={col.heading}
                  onChange={(e) => {
                    const cols = [...nav.footerColumns];
                    cols[cIdx] = { ...col, heading: e.target.value };
                    setSettings({
                      ...settings,
                      navigation: { ...nav, footerColumns: cols },
                    });
                  }}
                  className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm uppercase"
                />
                {col.links.map((l, lIdx) => (
                  <div key={l.id} className="flex flex-col gap-1 pb-2 border-b last:border-b-0 border-light-outline-variant">
                    <input
                      type="text"
                      disabled={!canWriteGlobal}
                      value={l.label}
                      onChange={(e) => {
                        const cols = [...nav.footerColumns];
                        const links = [...col.links];
                        links[lIdx] = { ...l, label: e.target.value };
                        cols[cIdx] = { ...col, links };
                        setSettings({
                          ...settings,
                          navigation: { ...nav, footerColumns: cols },
                        });
                      }}
                      className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface text-[12px]"
                    />
                    <input
                      type="text"
                      disabled={!canWriteGlobal}
                      value={l.href}
                      onChange={(e) => {
                        const cols = [...nav.footerColumns];
                        const links = [...col.links];
                        links[lIdx] = { ...l, href: e.target.value };
                        cols[cIdx] = { ...col, links };
                        setSettings({
                          ...settings,
                          navigation: { ...nav, footerColumns: cols },
                        });
                      }}
                      className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface font-mono text-[11px]"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
          {canWriteGlobal && (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveKey("navigation", nav)}
                className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Save Footer Settings
              </button>
            </div>
          )}
        </div>
      )}

      {/* GLOBAL TESTIMONIALS */}
      {tab === "testimonials" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
          {settings.global_testimonials.map((t: TestimonialItem, idx) => (
            <div
              key={t.id}
              className="p-4 rounded-md border border-light-outline-variant bg-light-surface-container-low grid grid-cols-1 md:grid-cols-3 gap-2.5"
            >
              <input
                type="text"
                disabled={!canWriteContent}
                value={t.name}
                onChange={(e) => {
                  const next = [...settings.global_testimonials];
                  next[idx] = { ...t, name: e.target.value };
                  setSettings({ ...settings, global_testimonials: next });
                }}
                placeholder="Author Name"
                className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
              />
              <input
                type="text"
                disabled={!canWriteContent}
                value={t.role}
                onChange={(e) => {
                  const next = [...settings.global_testimonials];
                  next[idx] = { ...t, role: e.target.value };
                  setSettings({ ...settings, global_testimonials: next });
                }}
                placeholder="Role & Company"
                className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={!canWriteContent}
                  value={t.tag}
                  onChange={(e) => {
                    const next = [...settings.global_testimonials];
                    next[idx] = { ...t, tag: e.target.value };
                    setSettings({ ...settings, global_testimonials: next });
                  }}
                  placeholder="Tag (e.g. Japan Desk)"
                  className="flex-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                />
                {canWriteContent && (
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        global_testimonials: settings.global_testimonials.filter(
                          (x) => x.id !== t.id
                        ),
                      })
                    }
                    className="px-2 text-light-error"
                  >
                    ×
                  </button>
                )}
              </div>
              <textarea
                rows={2}
                disabled={!canWriteContent}
                value={t.quote}
                onChange={(e) => {
                  const next = [...settings.global_testimonials];
                  next[idx] = { ...t, quote: e.target.value };
                  setSettings({ ...settings, global_testimonials: next });
                }}
                className="md:col-span-3 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
              />
            </div>
          ))}
          {canWriteContent && (
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    global_testimonials: [
                      ...settings.global_testimonials,
                      {
                        id: `test_${Date.now().toString(36)}`,
                        initials: "NC",
                        name: "New Client",
                        role: "VP Operations",
                        location: "Gurugram",
                        tag: "Corporate",
                        quote: "Seamless corporate leasing experience.",
                        rating: 5,
                      },
                    ],
                  })
                }
                className="px-3.5 py-2 rounded border border-light-primary text-light-primary font-label text-label-sm"
              >
                + Add Testimonial
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void saveKey(
                    "global_testimonials",
                    settings.global_testimonials
                  )
                }
                className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Save Global Testimonials
              </button>
            </div>
          )}
        </div>
      )}

      {/* GLOBAL FAQS */}
      {tab === "faqs" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
          {settings.global_faqs.map((faq: FaqSectionItem, idx) => (
            <div
              key={faq.id}
              className="p-4 rounded-md border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-2"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={!canWriteContent}
                  value={faq.question}
                  onChange={(e) => {
                    const next = [...settings.global_faqs];
                    next[idx] = { ...faq, question: e.target.value };
                    setSettings({ ...settings, global_faqs: next });
                  }}
                  className="flex-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
                />
                {canWriteContent && (
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        global_faqs: settings.global_faqs.filter(
                          (x) => x.id !== faq.id
                        ),
                      })
                    }
                    className="px-2 text-light-error"
                  >
                    ×
                  </button>
                )}
              </div>
              <textarea
                rows={2}
                disabled={!canWriteContent}
                value={faq.answer}
                onChange={(e) => {
                  const next = [...settings.global_faqs];
                  next[idx] = { ...faq, answer: e.target.value };
                  setSettings({ ...settings, global_faqs: next });
                }}
                className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-body-sm"
              />
            </div>
          ))}
          {canWriteContent && (
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    global_faqs: [
                      ...settings.global_faqs,
                      {
                        id: `faq_${Date.now().toString(36)}`,
                        question: "New FAQ Question?",
                        answer: "Detailed advisory response.",
                      },
                    ],
                  })
                }
                className="px-3.5 py-2 rounded border border-light-primary text-light-primary font-label text-label-sm"
              >
                + Add Global FAQ
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void saveKey("global_faqs", settings.global_faqs)
                }
                className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Save Global FAQs
              </button>
            </div>
          )}
        </div>
      )}

      {/* INQUIRIES INBOX */}
      {tab === "inquiries" && (
        <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Note</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Received</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 px-4 text-center text-body-sm text-light-on-surface-variant"
                  >
                    No inquiries received yet. Submissions from the Partner With
                    Us modal appear here automatically.
                  </td>
                </tr>
              ) : (
                inquiries.map((inq) => (
                  <tr
                    key={inq.id}
                    className="border-b last:border-b-0 border-light-outline-variant"
                  >
                    <td className="py-3 px-4 capitalize font-label text-label-sm">
                      {inq.inquiryType}
                    </td>
                    <td className="py-3 px-4 text-body-sm">
                      <div className="font-title">{inq.fullName}</div>
                      <div className="text-[12px] text-light-on-surface-variant">
                        {inq.email} · {inq.phone}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-body-sm text-light-on-surface-variant max-w-sm">
                      {inq.note || "—"}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        disabled={!canWriteContent}
                        value={inq.status}
                        onChange={async (e) => {
                          await fetch("/api/admin/inquiries", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              id: inq.id,
                              status: e.target.value,
                            }),
                          });
                          await load();
                        }}
                        className="px-2 py-1 rounded border border-light-outline-variant text-body-sm"
                      >
                        {["new", "reviewed", "contacted", "archived"].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-[12px] text-light-on-surface-variant">
                      {new Date(inq.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <MediaPickerModal
        open={ogPickerOpen}
        onClose={() => setOgPickerOpen(false)}
        onSelect={(a) =>
          setSettings({
            ...settings,
            site_global: { ...g, defaultOgImage: a.url },
          })
        }
      />
    </div>
  );
}
