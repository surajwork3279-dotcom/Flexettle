#!/usr/bin/env node
/**
 * Flexettle Enterprise CMS & Full SEO Platform — Mandatory 11-Suite E2E & SSR Verification Script
 */
import assert from "node:assert/strict";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3005";

const results = [];
function record(suite, name, ok, detail = "") {
  results.push({ suite, name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} [${suite}] ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) {
    throw new Error(`Assertion failed in [${suite}] ${name}: ${detail}`);
  }
}

class CookieClient {
  constructor() {
    this.cookie = "";
  }
  async req(path, opts = {}) {
    const headers = new Headers(opts.headers || {});
    if (this.cookie) headers.set("cookie", this.cookie);
    const res = await fetch(`${BASE}${path}`, {
      ...opts,
      headers,
      redirect: opts.redirect || "manual",
    });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) {
      const first = setCookie.split(";")[0];
      if (first.includes("flexettle_admin_session=")) {
        this.cookie = first.endsWith("=") ? "" : first;
      }
    }
    return res;
  }
  async json(path, opts = {}) {
    const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
    const res = await this.req(path, {
      ...opts,
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
    return { status: res.status, headers: res.headers, data };
  }
}

// 1x1 PNG binary for Media Library upload testing
const TINY_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

async function run() {
  const anon = new CookieClient();
  const admin = new CookieClient();
  const seoMgr = new CookieClient();
  const editor = new CookieClient();

  const cleanup = {
    userIds: [],
    pageIds: [],
    redirectIds: [],
    log404Ids: [],
    blogSlugs: [],
    mediaIds: [],
    backupIds: [],
    origRobots: null,
    origNav: null,
    origTracking: null,
  };

  try {
    // =========================================================================
    // SUITE 1: RBAC & AUTH ENFORCEMENT
    // =========================================================================
    {
      const unauth1 = await anon.req("/api/admin/pages");
      const unauth2 = await anon.req("/api/admin/users");
      const unauth3 = await anon.req("/api/admin/backups");
      record(
        "1-RBAC",
        "Unauthenticated admin APIs return 401",
        unauth1.status === 401 && unauth2.status === 401 && unauth3.status === 401,
        `statuses=${unauth1.status},${unauth2.status},${unauth3.status}`
      );

      const loginRes = await admin.json("/api/admin/login", {
        method: "POST",
        body: {
          username: process.env.ADMIN_USERNAME || "admin",
          password: process.env.ADMIN_PASSWORD || "admin",
        },
      });
      record("1-RBAC", "Admin login succeeds with session cookie", loginRes.status === 200 && Boolean(admin.cookie));

      // Create SEO Manager and Editor
      const uSeo = await admin.json("/api/admin/users", {
        method: "POST",
        body: {
          username: "qa_seo_mgr",
          email: "qa_seo@flexettle.com",
          fullName: "QA SEO Manager",
          password: "QaPassword123!",
          role: "seo_manager",
        },
      });
      record("1-RBAC", "Admin creates SEO Manager user", uSeo.status === 201, uSeo.data?.error || "");
      cleanup.userIds.push(uSeo.data.user.id);

      const uEd = await admin.json("/api/admin/users", {
        method: "POST",
        body: {
          username: "qa_editor",
          email: "qa_editor@flexettle.com",
          fullName: "QA Editor",
          password: "QaPassword123!",
          role: "editor",
        },
      });
      record("1-RBAC", "Admin creates Editor user", uEd.status === 201, uEd.data?.error || "");
      cleanup.userIds.push(uEd.data.user.id);

      // Login both roles
      const seoLogin = await seoMgr.json("/api/admin/login", {
        method: "POST",
        body: { username: "qa_seo_mgr", password: "QaPassword123!" },
      });
      const edLogin = await editor.json("/api/admin/login", {
        method: "POST",
        body: { username: "qa_editor", password: "QaPassword123!" },
      });
      record("1-RBAC", "SEO Manager & Editor login cleanly", seoLogin.status === 200 && edLogin.status === 200);

      // Editor 403 checks
      const edUsers = await editor.req("/api/admin/users");
      const edBackups = await editor.req("/api/admin/backups");
      const edRobots = await editor.json("/api/admin/robots", { method: "PUT", body: {} });
      const edTracking = await editor.json("/api/admin/settings", {
        method: "PUT",
        body: { key: "tracking", value: {} },
      });
      const edDelete = await editor.req("/api/admin/pages/page_home", { method: "DELETE" });
      record(
        "1-RBAC",
        "Editor blocked (403) on Users, Backups, Robots, Tracking & Page Delete",
        [edUsers, edBackups, edRobots, edTracking, edDelete].every((r) => r.status === 403),
        `statuses=${[edUsers, edBackups, edRobots, edTracking, edDelete].map((r) => r.status).join(",")}`
      );

      // SEO Manager 403 checks
      const seoUsers = await seoMgr.req("/api/admin/users");
      const seoBackups = await seoMgr.req("/api/admin/backups");
      const seoDelete = await seoMgr.req("/api/admin/pages/page_home", { method: "DELETE" });
      const seoRobotsGet = await seoMgr.req("/api/admin/robots");
      record(
        "1-RBAC",
        "SEO Manager allowed on Technical SEO, blocked (403) on Users/Backups/Delete",
        seoRobotsGet.status === 200 &&
          seoUsers.status === 403 &&
          seoBackups.status === 403 &&
          seoDelete.status === 403
      );

      // Last active Admin protection
      const usersList = await admin.json("/api/admin/users");
      const rootAdmin = usersList.data.users.find((u) => u.role === "admin");
      const delRoot = await admin.json(`/api/admin/users/${rootAdmin.id}`, {
        method: "DELETE",
      });
      record(
        "1-RBAC",
        "Deleting last active Admin is blocked (400)",
        delRoot.status === 400,
        delRoot.data?.error || ""
      );
    }

    // =========================================================================
    // SUITE 2: DYNAMIC PAGE LIFECYCLE, PAGE BUILDER & SLUG-CHANGE 301
    // =========================================================================
    let qaPageId = "";
    let dupPageId = "";
    {
      // Create as Editor (verifying Editor CAN create & edit pages!)
      const createRes = await editor.json("/api/admin/pages", {
        method: "POST",
        body: {
          title: "QA Managed Suites",
          slug: "/test-qa/managed-suites",
          status: "published",
          content: {
            heroEyebrow: "QA Suite",
            h1: "Enterprise Managed Suites in Gurugram",
            intro: "Automated Page Builder SSR test.",
            sections: [
              {
                id: "s_banner",
                type: "banner",
                visible: true,
                surface: "white",
                eyebrow: "Flagship Hub",
                headingLevel: "h1",
                heading: "QA Banner Section Heading",
                subheading: "Banner subheading text.",
                alignment: "left",
                imageUrl: "/images/hero-cyber-city.webp",
                imageAlt: "QA Banner Cyber City ALT",
              },
              {
                id: "s_textimg",
                type: "text_image",
                visible: true,
                surface: "slate",
                eyebrow: "Overview",
                heading: "QA Text And Image Heading",
                bodyHtml: "<p>Structured rich text body for QA.</p>",
                mediaPosition: "right",
                imageUrl: "/images/korea-desk-workspace.webp",
                imageAlt: "QA TextImage Workspace ALT",
              },
              {
                id: "s_svc",
                type: "services_grid",
                visible: true,
                surface: "white",
                eyebrow: "Capabilities",
                heading: "QA Services Grid Heading",
                intro: "Grid intro",
                cards: [
                  {
                    id: "c1",
                    icon: "apartment",
                    title: "Turnkey Floor Leasing",
                    description: "Full floor leasing.",
                    bullets: ["LEED Gold"],
                  },
                ],
              },
              {
                id: "s_loc",
                type: "location_block",
                visible: true,
                surface: "slate",
                eyebrow: "Locations",
                heading: "QA Location Block Heading",
                intro: "Corridors",
                locations: [
                  {
                    id: "l1",
                    name: "DLF Cyber City QA Hub",
                    tagline: "NH-48",
                    address: "Phase 2, Gurugram",
                    metrics: ["5 min to Metro"],
                    badges: ["Grade-A"],
                  },
                ],
              },
              {
                id: "s_test",
                type: "testimonials",
                visible: true,
                surface: "white",
                eyebrow: "Proof",
                heading: "QA Testimonials Heading",
                intro: "",
                sourceMode: "global",
                items: [],
              },
              {
                id: "s_faq",
                type: "faq",
                visible: true,
                surface: "slate",
                eyebrow: "FAQ",
                heading: "QA FAQ Heading",
                intro: "",
                sourceMode: "custom",
                autoEmitFaqSchema: true,
                items: [
                  {
                    id: "q1",
                    question: "Does Flexettle manage custom office fit-outs?",
                    answer: "Yes, end-to-end design and build.",
                  },
                ],
              },
              {
                id: "s_cta",
                type: "cta",
                visible: true,
                surface: "white",
                eyebrow: "Next Steps",
                heading: "QA CTA Heading",
                description: "Speak with our desk.",
                includeWhatsappButton: true,
              },
            ],
          },
        },
      });
      record("2-Pages", "Editor creates published Page Builder page", createRes.status === 201, createRes.data?.error || "");
      qaPageId = createRes.data.page.id;
      cleanup.pageIds.push(qaPageId);

      // Verify raw SSR HTML renders all sections & ALT texts
      const pageRes = await anon.req("/test-qa/managed-suites");
      const html = await pageRes.text();
      const hasAll =
        pageRes.status === 200 &&
        html.includes("QA Banner Section Heading") &&
        html.includes("QA Banner Cyber City ALT") &&
        html.includes("QA Text And Image Heading") &&
        html.includes("QA TextImage Workspace ALT") &&
        html.includes("QA Services Grid Heading") &&
        html.includes("QA Location Block Heading") &&
        html.includes("QA Testimonials Heading") &&
        html.includes("QA FAQ Heading") &&
        html.includes("QA CTA Heading") &&
        html.includes('"@type":"FAQPage"');
      record("2-Pages", "Raw SSR HTML renders all 7 sections, ALT texts & auto FAQPage JSON-LD", hasAll, `status=${pageRes.status}`);

      // Duplicate page -> draft returns 404 publicly, 200 with authenticated ?preview=1
      const dupRes = await editor.json(`/api/admin/pages/${qaPageId}/duplicate`, { method: "POST" });
      record("2-Pages", "Duplicate page creates unique draft copy", dupRes.status === 201);
      dupPageId = dupRes.data.page.id;
      cleanup.pageIds.push(dupPageId);

      const pubDraft = await anon.req(dupRes.data.page.slug);
      const authPreview = await admin.req(`${dupRes.data.page.slug}?preview=1`);
      const previewHtml = await authPreview.text();
      record(
        "2-Pages",
        "Draft page 404s publicly & renders 200 with noindex in authenticated preview",
        pubDraft.status === 404 &&
          authPreview.status === 200 &&
          previewHtml.includes("Draft Preview Mode") &&
          previewHtml.includes("noindex"),
        `pub=${pubDraft.status}, preview=${authPreview.status}`
      );

      // Slug change on published page with auto-redirect
      const renameRes = await admin.json(`/api/admin/pages/${qaPageId}`, {
        method: "PUT",
        body: {
          slug: "/test-qa/enterprise-suites",
          createSlugRedirect: true,
          redirectStatusCode: 301,
        },
      });
      record("2-Pages", "Published slug rename auto-creates 301 redirect", renameRes.status === 200 && Boolean(renameRes.data.redirect));
      if (renameRes.data.redirect) cleanup.redirectIds.push(renameRes.data.redirect.id);

      const oldRes = await anon.req("/test-qa/managed-suites");
      const newRes = await anon.req("/test-qa/enterprise-suites");
      record(
        "2-Pages",
        "Old URL returns HTTP 301 to new slug and new URL returns 200",
        oldRes.status === 301 &&
          (oldRes.headers.get("location") || "").endsWith("/test-qa/enterprise-suites") &&
          newRes.status === 200,
        `old=${oldRes.status} loc=${oldRes.headers.get("location")}, new=${newRes.status}`
      );
    }

    // =========================================================================
    // SUITE 3: INDIVIDUAL ON-PAGE SEO SSR <head> VERIFICATION
    // =========================================================================
    {
      const seoSave = await admin.json(`/api/admin/pages/${qaPageId}`, {
        method: "PUT",
        body: {
          seo: {
            metaTitle: "QA Custom Meta Title | Flexettle",
            metaDescription: "QA Custom Meta Description for SSR verification.",
            autoCanonical: false,
            canonicalUrl: "https://flexettle.com/test-qa/enterprise-suites",
            robotsIndex: "noindex",
            robotsFollow: "nofollow",
            ogTitle: "QA OG Title",
            ogDescription: "QA OG Desc",
            ogImage: "/images/japan-desk-apartment.webp",
            ogUrl: "https://flexettle.com/test-qa/enterprise-suites",
            ogType: "website",
            twitterCard: "summary_large_image",
            twitterTitle: "QA Twitter Title",
            twitterDescription: "QA Twitter Desc",
            twitterImage: "/images/korea-desk-workspace.webp",
          },
          customHead: '<meta name="qa-custom-head" content="verified-ssr-tag" />',
          customFooter: '<script id="qa-custom-footer">window.__qaFooter=true;</script>',
        },
      });
      record("3-OnPageSEO", "Save full On-Page SEO + Custom Head/Footer", seoSave.status === 200, seoSave.data?.error || "");

      const htmlRes = await anon.req("/test-qa/enterprise-suites");
      const html = await htmlRes.text();
      const headEnd = html.indexOf("</head>");
      const headSlice = headEnd > 0 ? html.slice(0, headEnd) : html;
      const headChecks = [
        "QA Custom Meta Title | Flexettle",
        "QA Custom Meta Description for SSR verification.",
        'rel="canonical" href="https://flexettle.com/test-qa/enterprise-suites"',
        "noindex",
        "nofollow",
        "QA OG Title",
        "QA OG Desc",
        "japan-desk-apartment.webp",
        "QA Twitter Title",
        "QA Twitter Desc",
        "korea-desk-workspace.webp",
        'name="qa-custom-head"',
        "verified-ssr-tag",
      ];
      const missing = headChecks.filter((token) => !headSlice.includes(token));
      record("3-OnPageSEO", "All SEO, OG, Twitter & Custom Head tags exist verbatim in SSR <head>", missing.length === 0, missing.join(", "));

      // Verify noindex excludes from /sitemap.xml
      const smNoindex = await (await anon.req("/sitemap.xml")).text();
      record("3-OnPageSEO", "noindex page excluded from /sitemap.xml", !smNoindex.includes("/test-qa/enterprise-suites"));

      // Restore index, follow and confirm re-added to sitemap
      await seoMgr.json(`/api/admin/pages/${qaPageId}`, {
        method: "PUT",
        body: {
          seo: {
            ...seoSave.data.page.seo,
            robotsIndex: "index",
            robotsFollow: "follow",
          },
        },
      });
      const smIndex = await (await anon.req("/sitemap.xml")).text();
      record("3-OnPageSEO", "SEO Manager restores index & page re-appears in /sitemap.xml", smIndex.includes("/test-qa/enterprise-suites"));
    }

    // =========================================================================
    // SUITE 4: SCHEMA MARKUP VALIDATION & MULTI-ENTITY SSR
    // =========================================================================
    {
      // Reject invalid JSON
      const badSchema = await seoMgr.json(`/api/admin/pages/${qaPageId}`, {
        method: "PUT",
        body: {
          schemas: [
            {
              id: "bad1",
              label: "Broken JSON",
              schemaType: "WebPage",
              enabled: true,
              jsonLd: "{ broken json",
            },
          ],
        },
      });
      record("4-Schema", "Invalid JSON-LD rejected with 400", badSchema.status === 400);

      // Linter detects duplicate @type & missing required properties
      const lintRes = await seoMgr.json("/api/admin/schema/validate", {
        method: "POST",
        body: {
          schemas: [
            {
              id: "s1",
              label: "WebPage 1",
              schemaType: "WebPage",
              enabled: true,
              jsonLd: JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: "A", url: "https://flexettle.com/a" }),
            },
            {
              id: "s2",
              label: "WebPage 2",
              schemaType: "WebPage",
              enabled: true,
              jsonLd: JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage" }),
            },
          ],
        },
      });
      const hasDupWarn = lintRes.data.validation.warnings.some((w) => w.code === "DUPLICATE_TYPE");
      const hasReqErr = lintRes.data.validation.errors.some((e) => e.code === "MISSING_REQUIRED_PROPERTY");
      record("4-Schema", "Linter flags duplicate @type warning & missing required property error", hasDupWarn && hasReqErr);

      // Save 3 valid schemas (2 enabled, 1 disabled) and check SSR output
      const multiSave = await seoMgr.json(`/api/admin/pages/${qaPageId}`, {
        method: "PUT",
        body: {
          schemas: [
            {
              id: "en1",
              label: "WebPage",
              schemaType: "WebPage",
              enabled: true,
              jsonLd: JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: "QA Multi WebPage", url: "https://flexettle.com/test-qa/enterprise-suites" }),
            },
            {
              id: "en2",
              label: "LocalBusiness",
              schemaType: "LocalBusiness",
              enabled: true,
              jsonLd: JSON.stringify({ "@context": "https://schema.org", "@type": "LocalBusiness", name: "QA Multi LocalBiz", address: { "@type": "PostalAddress", addressLocality: "Gurugram" } }),
            },
            {
              id: "dis3",
              label: "Disabled Service",
              schemaType: "Service",
              enabled: false,
              jsonLd: JSON.stringify({ "@context": "https://schema.org", "@type": "Service", name: "SHOULD_NOT_RENDER", provider: { "@type": "Organization", name: "Flexettle" } }),
            },
          ],
        },
      });
      record("4-Schema", "SEO Manager saves valid multi-entity schemas", multiSave.status === 200);
      const html = await (await anon.req("/test-qa/enterprise-suites")).text();
      record(
        "4-Schema",
        "SSR HTML contains enabled schemas only (zero disabled)",
        html.includes("QA Multi WebPage") &&
          html.includes("QA Multi LocalBiz") &&
          !html.includes("SHOULD_NOT_RENDER")
      );
    }

    // =========================================================================
    // SUITE 5: TECHNICAL SEO (ROBOTS, LOOPS, CHAINS & 404 MONITOR)
    // =========================================================================
    {
      // Robots.txt live edit
      const robGet = await seoMgr.json("/api/admin/robots");
      cleanup.origRobots = robGet.data.robots;
      await seoMgr.json("/api/admin/robots", {
        method: "PUT",
        body: {
          ...cleanup.origRobots,
          customRawRules: "Disallow: /qa-secret-crawl-test/",
        },
      });
      const robText = await (await anon.req("/robots.txt")).text();
      record("5-TechSEO", "Live /robots.txt immediately reflects Admin update", robText.includes("Disallow: /qa-secret-crawl-test/"));
      // Restore robots
      await seoMgr.json("/api/admin/robots", { method: "PUT", body: cleanup.origRobots });

      // Redirect loop blocking
      const selfLoop = await seoMgr.json("/api/admin/redirects", {
        method: "POST",
        body: { sourcePath: "/qa-self-loop", targetUrl: "/qa-self-loop", statusCode: 301 },
      });
      const rA = await seoMgr.json("/api/admin/redirects", {
        method: "POST",
        body: { sourcePath: "/qa-loop-a", targetUrl: "/qa-loop-b", statusCode: 301 },
      });
      if (rA.data?.redirect) cleanup.redirectIds.push(rA.data.redirect.id);
      const rB = await seoMgr.json("/api/admin/redirects", {
        method: "POST",
        body: { sourcePath: "/qa-loop-b", targetUrl: "/qa-loop-a", statusCode: 301 },
      });
      record(
        "5-TechSEO",
        "Self-loop & 2-hop redirect loop hard-blocked (400)",
        selfLoop.status === 400 && rA.status === 201 && rB.status === 400
      );

      // Chain detection & flattening
      const c1 = await seoMgr.json("/api/admin/redirects", {
        method: "POST",
        body: { sourcePath: "/qa-chain-1", targetUrl: "/qa-chain-2", statusCode: 301 },
      });
      const c2 = await seoMgr.json("/api/admin/redirects", {
        method: "POST",
        body: { sourcePath: "/qa-chain-2", targetUrl: "/properties", statusCode: 301 },
      });
      if (c1.data?.redirect) cleanup.redirectIds.push(c1.data.redirect.id);
      if (c2.data?.redirect) cleanup.redirectIds.push(c2.data.redirect.id);

      const listRed = await seoMgr.json("/api/admin/redirects");
      const chainDetected = listRed.data.analysis.items[c1.data.redirect.id]?.hasChain === true;
      const flatRes = await seoMgr.json("/api/admin/redirects/flatten", {
        method: "POST",
        body: { id: c1.data.redirect.id },
      });
      const hopCheck = await anon.req("/qa-chain-1");
      record(
        "5-TechSEO",
        "Redirect chain detected, flattened via API, and returns direct 301 -> /properties",
        chainDetected &&
          flatRes.data.flattenedCount === 1 &&
          hopCheck.status === 301 &&
          (hopCheck.headers.get("location") || "").endsWith("/properties"),
        `status=${hopCheck.status} loc=${hopCheck.headers.get("location")}`
      );

      // 404 capture & 1-click redirect
      const nfPath = `/qa-missing-404-${Date.now()}`;
      const nfHit = await anon.req(nfPath);
      await nfHit.text(); // ensure SSR not-found completes
      const nfList = await seoMgr.json("/api/admin/404-logs");
      const nfEntry = nfList.data.logs.find((l) => l.path === nfPath);
      record("5-TechSEO", "Missing URL returns 404 & logs into flexettle_404_logs", nfHit.status === 404 && Boolean(nfEntry));
      if (nfEntry) {
        cleanup.log404Ids.push(nfEntry.id);
        const oneClick = await seoMgr.json(`/api/admin/404-logs/${nfEntry.id}/redirect`, {
          method: "POST",
          body: { targetUrl: "/services", statusCode: 301 },
        });
        if (oneClick.data?.redirect) cleanup.redirectIds.push(oneClick.data.redirect.id);
        const afterRedir = await anon.req(nfPath);
        record(
          "5-TechSEO",
          "1-Click 404 redirect marks log 'redirected' and serves HTTP 301 -> /services",
          oneClick.status === 201 &&
            oneClick.data.log.status === "redirected" &&
            afterRedir.status === 301 &&
            (afterRedir.headers.get("location") || "").endsWith("/services")
        );
      }
    }

    // =========================================================================
    // SUITE 6: SCHEDULED BLOG LIFECYCLE & AUTO BlogPosting SCHEMA
    // =========================================================================
    {
      const futureIso = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      const slug = "qa-scheduled-insight";
      cleanup.blogSlugs.push(slug);
      const bCreate = await editor.json("/api/admin/blogs", {
        method: "POST",
        body: {
          slug,
          title: "QA Scheduled Corporate Guide",
          excerpt: "Testing scheduled publishing and auto BlogPosting JSON-LD.",
          contentHtml: "<p>Scheduled body content.</p>",
          coverImage: "/images/hero-cyber-city.webp",
          featuredImageAlt: "QA Scheduled Cover ALT",
          author: "QA Author",
          category: "Commercial Properties",
          tags: ["Gurugram", "QA"],
          readTime: "4 min read",
          publishDate: "2026-12-28",
          scheduledAt: futureIso,
          status: "scheduled",
          featured: false,
          metaTitle: "QA Blog Meta Title | Flexettle",
          metaDescription: "QA Blog Meta Description.",
        },
      });
      record("6-Blogs", "Editor creates future-scheduled blog post", bCreate.status === 201, bCreate.data?.error || "");

      const pubFuture = await anon.req(`/blogs/${slug}`);
      const smFuture = await (await anon.req("/sitemap.xml")).text();
      const prevFuture = await admin.req(`/blogs/${slug}?preview=1`);
      record(
        "6-Blogs",
        "Future scheduled blog hidden publicly (404 + not in sitemap) & visible in preview",
        pubFuture.status === 404 && !smFuture.includes(`/blogs/${slug}`) && prevFuture.status === 200
      );

      // Move scheduledAt to 1 minute in the past
      const pastIso = new Date(Date.now() - 60 * 1000).toISOString();
      await editor.json(`/api/admin/blogs/${slug}`, {
        method: "PUT",
        body: { ...bCreate.data.blog, scheduledAt: pastIso, status: "scheduled" },
      });

      const pubLive = await anon.req(`/blogs/${slug}`);
      const liveHtml = await pubLive.text();
      const smLive = await (await anon.req("/sitemap.xml")).text();
      const blogPostingCount = (liveHtml.match(/"@type":"BlogPosting"/g) || []).length;
      record(
        "6-Blogs",
        "Past scheduled blog auto-publishes with SSR Meta + single auto BlogPosting JSON-LD",
        pubLive.status === 200 &&
          smLive.includes(`/blogs/${slug}`) &&
          liveHtml.includes("QA Blog Meta Title | Flexettle") &&
          liveHtml.includes("QA Scheduled Cover ALT") &&
          blogPostingCount === 1,
        `status=${pubLive.status}, blogPostingCount=${blogPostingCount}`
      );
    }

    // =========================================================================
    // SUITE 7: MEDIA LIBRARY UPLOAD, ALT EDIT, IN-USE GUARD & SAFE DELETE
    // =========================================================================
    {
      const fd = new FormData();
      fd.append(
        "file",
        new Blob([Buffer.from(TINY_PNG_BASE64, "base64")], { type: "image/png" }),
        "qa-test-upload.png"
      );
      fd.append("altText", "Initial QA Alt");
      const upRes = await editor.req("/api/admin/media", { method: "POST", body: fd });
      const upJson = await upRes.json();
      record("7-Media", "Editor uploads PNG -> auto-WebP in persistent uploads volume", upRes.status === 201 && upJson.media.url.endsWith(".webp"));
      const mediaId = upJson.media.id;
      const mediaUrl = upJson.media.url;
      cleanup.mediaIds.push(mediaId);

      // Confirm served over HTTP
      const serveRes = await anon.req(mediaUrl);
      record("7-Media", "Uploaded WebP served via /api/uploads/[filename] (200)", serveRes.status === 200);

      // Update ALT & caption
      const patchRes = await editor.json(`/api/admin/media/${mediaId}`, {
        method: "PATCH",
        body: { altText: "Updated QA Media ALT", caption: "QA Caption" },
      });
      record("7-Media", "Update media ALT & caption", patchRes.status === 200 && patchRes.data.media.altText === "Updated QA Media ALT");

      // Attach to QA page -> verify 409 MEDIA_IN_USE warning
      await admin.json(`/api/admin/pages/${qaPageId}`, {
        method: "PUT",
        body: { seo: { ogImage: mediaUrl } },
      });
      const inUseDel = await editor.json(`/api/admin/media/${mediaId}`, { method: "DELETE" });
      record("7-Media", "Deleting in-use media blocked with 409 MEDIA_IN_USE warning", inUseDel.status === 409 && inUseDel.data.code === "MEDIA_IN_USE");
    }

    // =========================================================================
    // SUITE 8: TRACKING & INTEGRATIONS ISOLATION
    // =========================================================================
    {
      const setRes = await admin.json("/api/admin/settings");
      cleanup.origTracking = setRes.data.settings.tracking;
      cleanup.origNav = setRes.data.settings.navigation;

      const trSave = await seoMgr.json("/api/admin/settings", {
        method: "PUT",
        body: {
          key: "tracking",
          value: {
            gtm: { containerId: "GTM-TEST123", enabled: true },
            ga4: { measurementId: "G-TEST123456", enabled: true },
            googleAds: { conversionId: "AW-123456789", conversionLabel: "", enabled: true },
            metaPixel: { pixelId: "123456789012345", enabled: true },
            verification: { googleSiteVerification: "qa-gsc-token", bingSiteVerification: "" },
            customTags: [],
          },
        },
      });
      record("8-Tracking", "SEO Manager saves GTM/GA4/Ads/Meta Pixel IDs", trSave.status === 200, trSave.data?.error || "");

      const homeHtml = await (await anon.req("/")).text();
      const adminHtml = await (await admin.req("/admin")).text();
      const allOnHome =
        homeHtml.includes("GTM-TEST123") &&
        homeHtml.includes("G-TEST123456") &&
        homeHtml.includes("AW-123456789") &&
        homeHtml.includes("123456789012345") &&
        homeHtml.includes("qa-gsc-token");
      const noneOnAdmin =
        !adminHtml.includes("GTM-TEST123") &&
        !adminHtml.includes("G-TEST123456") &&
        !adminHtml.includes("AW-123456789") &&
        !adminHtml.includes("123456789012345");
      record("8-Tracking", "Tracking tags render in SSR HTML on / and are strictly excluded from /admin", allOnHome && noneOnAdmin);

      // Clear test tracking IDs immediately
      await admin.json("/api/admin/settings", {
        method: "PUT",
        body: { key: "tracking", value: cleanup.origTracking },
      });
    }

    // =========================================================================
    // SUITE 9: WEBSITE SETTINGS LIVE UPDATE
    // =========================================================================
    {
      const modifiedNav = {
        ...cleanup.origNav,
        headerLinks: cleanup.origNav.headerLinks.map((l) =>
          l.href === "/about-us" ? { ...l, label: "About Flexettle QA" } : l
        ),
      };
      await admin.json("/api/admin/settings", {
        method: "PUT",
        body: { key: "navigation", value: modifiedNav },
      });
      const homeHtml = await (await anon.req("/")).text();
      record("9-Settings", "Live Header nav edit immediately renders on /", homeHtml.includes("About Flexettle QA"));

      await admin.json("/api/admin/settings", {
        method: "PUT",
        body: { key: "navigation", value: cleanup.origNav },
      });
    }

    // =========================================================================
    // SUITE 10: REVISION HISTORY & FULL BACKUP / RESTORE ROUND-TRIP
    // =========================================================================
    {
      const revs = await admin.json(`/api/admin/revisions?entityType=page&entityId=${qaPageId}`);
      record("10-RevBackup", "Multiple page revisions recorded", revs.data.revisions.length >= 2, `count=${revs.data.revisions.length}`);

      const oldest = revs.data.revisions[revs.data.revisions.length - 1];
      const restoreRev = await admin.json(`/api/admin/revisions/${oldest.id}/restore`, { method: "POST" });
      const revsAfter = await admin.json(`/api/admin/revisions?entityType=page&entityId=${qaPageId}`);
      record(
        "10-RevBackup",
        "1-Click Revision Restore reverts content & creates safety snapshot",
        restoreRev.status === 200 && revsAfter.data.revisions.length > revs.data.revisions.length
      );

      // Create Full Backup
      const bkp = await admin.json("/api/admin/backups", {
        method: "POST",
        body: { label: "QA Automated Full Backup" },
      });
      record("10-RevBackup", "Admin creates full CMS backup", bkp.status === 201);
      cleanup.backupIds.push(bkp.data.backup.id);

      // Download & validate JSON
      const dlRes = await admin.req(`/api/admin/backups/${bkp.data.backup.id}?download=1`);
      const dlJson = await dlRes.json();
      record("10-RevBackup", "Backup downloads valid JSON v1.0 payload", dlRes.status === 200 && dlJson.version === "1.0" && Array.isArray(dlJson.pages));

      // Verify typed RESTORE confirmation required
      const badRestore = await admin.json("/api/admin/backups/restore", {
        method: "POST",
        body: { backupId: bkp.data.backup.id, confirmText: "wrong" },
      });
      const goodRestore = await admin.json("/api/admin/backups/restore", {
        method: "POST",
        body: { backupId: bkp.data.backup.id, confirmText: "RESTORE" },
      });
      if (goodRestore.data?.safetyBackupId) {
        cleanup.backupIds.push(goodRestore.data.safetyBackupId);
      }
      record(
        "10-RevBackup",
        "Backup restore enforces RESTORE confirmation & completes with safety backup",
        badRestore.status === 400 && goodRestore.status === 200 && Boolean(goodRestore.data.safetyBackupId)
      );
    }

    // =========================================================================
    // CLEANUP ALL QA TEST RECORDS BEFORE ZERO-REGRESSION CHECK
    // =========================================================================
    for (const id of cleanup.pageIds) {
      await admin.req(`/api/admin/pages/${id}?reassignChildren=1`, { method: "DELETE" });
    }
    for (const slug of cleanup.blogSlugs) {
      await admin.req(`/api/admin/blogs/${encodeURIComponent(slug)}`, { method: "DELETE" });
    }
    for (const id of cleanup.redirectIds) {
      await admin.req(`/api/admin/redirects/${id}`, { method: "DELETE" });
    }
    for (const id of cleanup.log404Ids) {
      await admin.req(`/api/admin/404-logs/${id}`, { method: "DELETE" });
    }
    for (const id of cleanup.mediaIds) {
      await admin.req(`/api/admin/media/${id}?force=1`, { method: "DELETE" });
    }
    for (const id of cleanup.backupIds) {
      await admin.req(`/api/admin/backups/${id}`, { method: "DELETE" });
    }
    for (const id of cleanup.userIds) {
      await admin.req(`/api/admin/users/${id}`, { method: "DELETE" });
    }

    // =========================================================================
    // SUITE 11: ZERO-REGRESSION CHECK ACROSS ALL FLEXETTLE PAGES
    // =========================================================================
    {
      const routes = [
        "/",
        "/about-us",
        "/services",
        "/services/property-agent-for-japanese",
        "/services/property-agent-for-koreans",
        "/properties",
        "/properties/dlf-park-place",
        "/blogs",
        "/contact",
        "/privacy-policy",
        "/terms-and-conditions",
      ];
      const failures = [];
      let homeHasPhone = false;
      for (const route of routes) {
        const res = await anon.req(route);
        const text = await res.text();
        if (res.status !== 200) failures.push(`${route}=${res.status}`);
        if (route === "/") homeHasPhone = text.includes("+91 98995 57876");
      }
      const propsRes = await admin.json("/api/admin/properties");
      record(
        "11-ZeroRegression",
        "All 11 existing Flexettle routes return HTTP 200, keep +91 98995 57876 visible, and preserve all 17 properties",
        failures.length === 0 && homeHasPhone && propsRes.data.properties.length >= 17,
        `failures=[${failures.join(",")}], homeHasPhone=${homeHasPhone}, props=${propsRes.data.properties.length}`
      );
    }

    console.log(`\nALL ${results.length}/${results.length} ASSERTIONS PASSED!`);
  } catch (err) {
    console.error("\nVERIFICATION FAILED:", err);
    process.exitCode = 1;
  }
}

void run();
