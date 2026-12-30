import { PROPERTIES, type PropertyItem } from "@/data/flexettle";
import {
  createDefaultSeo,
  isBlogPubliclyLive,
  normalizePagePath,
  slugify,
  type AuditLogRecord,
  type BackupPayload,
  type BackupRecord,
  type BlogPost,
  type CmsUser,
  type CmsUserRecord,
  type InquiryRecord,
  type MediaAsset,
  type MediaUsageRef,
  type NotFoundLog,
  type PageRecord,
  type RedirectRule,
  type RevisionEntityType,
  type RevisionRecord,
  type SessionRecord,
  type SettingsKey,
  type SiteSettingsBundle,
  type TaxonomyTerm,
  type UserRole,
} from "@/lib/cmsTypes";
import {
  ensureDbReady,
  hasPostgres,
  pgQuery,
  pgTransaction,
  readLocalStore,
  setInitRunner,
  writeLocalStore,
} from "./client";
import { createEntityId } from "./password";
import { runMigrations } from "./schema";
import {
  buildDefaultAdminUser,
  buildDefaultSettings,
  buildInitialBlogs,
  buildSeedPages,
  buildSeedRedirects,
  buildSeedTaxonomies,
  discoverInitialMedia,
} from "./seed";

// Local JSON store filenames (dev fallback when DATABASE_URL unset)
const FILES = {
  users: "cms-users.json",
  sessions: "cms-sessions.json",
  properties: "cms-properties.json",
  pages: "cms-pages.json",
  blogs: "cms-blogs.json",
  taxonomies: "cms-taxonomies.json",
  media: "cms-media.json",
  redirects: "cms-redirects.json",
  notFound: "cms-404-logs.json",
  settings: "cms-settings.json",
  inquiries: "cms-inquiries.json",
  revisions: "cms-revisions.json",
  backups: "cms-backups.json",
  audit: "cms-audit-logs.json",
} as const;

// ---------- In-memory redirect cache (invalidated immediately on redirect writes) ----------

let redirectCache: { map: Map<string, RedirectRule>; loadedAt: number } | null =
  null;
const REDIRECT_CACHE_TTL_MS = 15_000;

export function invalidateRedirectCache(): void {
  redirectCache = null;
}

// ---------- Startup Migration & Idempotent Seeding ----------

async function initializeStorage(): Promise<void> {
  if (hasPostgres()) {
    await runMigrations();

    // Seed default admin if users table empty
    const userCount = await pgQuery<{ c: string }>(
      "SELECT COUNT(*)::text AS c FROM flexettle_users"
    );
    if (Number(userCount.rows[0]?.c ?? 0) === 0) {
      const admin = buildDefaultAdminUser();
      await pgQuery(
        `INSERT INTO flexettle_users (id, username, email, full_name, password_hash, role, is_active, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT DO NOTHING`,
        [
          admin.id,
          admin.username,
          admin.email,
          admin.fullName,
          admin.passwordHash,
          admin.role,
          admin.isActive,
          admin.createdAt,
          admin.updatedAt,
        ]
      );
    }

    // Seed properties
    const propCount = await pgQuery<{ c: string }>(
      "SELECT COUNT(*)::text AS c FROM flexettle_properties"
    );
    if (Number(propCount.rows[0]?.c ?? 0) === 0) {
      for (let i = 0; i < PROPERTIES.length; i++) {
        const p = PROPERTIES[i];
        await pgQuery(
          `INSERT INTO flexettle_properties (slug, sort_order, data, updated_at)
           VALUES ($1,$2,$3,NOW()) ON CONFLICT (slug) DO NOTHING`,
          [p.slug, i + 1, JSON.stringify(p)]
        );
      }
    }

    // Seed pages
    const pageCount = await pgQuery<{ c: string }>(
      "SELECT COUNT(*)::text AS c FROM flexettle_pages"
    );
    if (Number(pageCount.rows[0]?.c ?? 0) === 0) {
      const seedPages = buildSeedPages();
      // Insert parents first (parentId === null), then children
      const ordered = [
        ...seedPages.filter((p) => !p.parentId),
        ...seedPages.filter((p) => p.parentId),
      ];
      for (const p of ordered) {
        await pgQuery(
          `INSERT INTO flexettle_pages (
            id, slug, parent_id, title, page_type, status, sort_order, content, seo, schemas,
            custom_head, custom_footer, sitemap_include, sitemap_priority, sitemap_changefreq,
            is_deletable, published_at, created_by, updated_by, created_at, updated_at
          ) VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21
          ) ON CONFLICT (slug) DO NOTHING`,
          [
            p.id,
            p.slug,
            p.parentId,
            p.title,
            p.pageType,
            p.status,
            p.sortOrder,
            JSON.stringify(p.content),
            JSON.stringify(p.seo),
            JSON.stringify(p.schemas),
            p.customHead,
            p.customFooter,
            p.sitemapInclude,
            p.sitemapPriority,
            p.sitemapChangeFreq,
            p.isDeletable,
            p.publishedAt,
            p.createdBy,
            p.updatedBy,
            p.createdAt,
            p.updatedAt,
          ]
        );
      }
    } else {
      // Idempotent content refresh: if core pages still have the legacy initial seed metadata,
      // upgrade them to the updated SEO copy without overwriting any admin-customized pages.
      const seedPages = buildSeedPages();
      const legacyTitles: Record<string, string> = {
        page_home:
          "Flexettle — Corporate Real Estate & Japanese / Korean Expat Advisory",
        page_about:
          "About Us — Corporate Real Estate Consultant in Gurugram | Flexettle",
        page_services:
          "Corporate Real Estate Services in Gurugram | Flexettle",
      };
      for (const [pageId, oldTitle] of Object.entries(legacyTitles)) {
        const fresh = seedPages.find((p) => p.id === pageId);
        if (!fresh) continue;
        await pgQuery(
          `UPDATE flexettle_pages
           SET content = jsonb_set(
                 jsonb_set(
                   jsonb_set(content, '{heroEyebrow}', to_jsonb($2::text)),
                   '{h1}', to_jsonb($3::text)
                 ),
                 '{intro}', to_jsonb($4::text)
               ),
               seo = $5::jsonb,
               updated_at = NOW()
           WHERE id = $1
             AND seo->>'metaTitle' = $6`,
          [
            pageId,
            fresh.content.heroEyebrow ?? "",
            fresh.content.h1,
            fresh.content.intro ?? "",
            JSON.stringify(fresh.seo),
            oldTitle,
          ]
        );
      }
    }

    // Seed blogs
    const blogCount = await pgQuery<{ c: string }>(
      "SELECT COUNT(*)::text AS c FROM flexettle_blogs"
    );
    if (Number(blogCount.rows[0]?.c ?? 0) === 0) {
      for (const b of buildInitialBlogs()) {
        await pgQuery(
          `INSERT INTO flexettle_blogs (slug, status, scheduled_at, publish_date, published_at, data, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (slug) DO NOTHING`,
          [
            b.slug,
            b.status,
            b.scheduledAt ?? null,
            b.publishDate,
            b.publishedAt ?? null,
            JSON.stringify(b),
            b.updatedAt,
          ]
        );
      }
    } else {
      // Backfill topic-specific FAQs on seeded blogs that have no FAQs saved yet
      for (const b of buildInitialBlogs()) {
        if (!b.faqs || b.faqs.length === 0) continue;
        await pgQuery(
          `UPDATE flexettle_blogs
           SET data = jsonb_set(data, '{faqs}', $2::jsonb, true)
           WHERE slug = $1
             AND (data->'faqs' IS NULL OR jsonb_typeof(data->'faqs') <> 'array' OR jsonb_array_length(data->'faqs') = 0)`,
          [b.slug, JSON.stringify(b.faqs)]
        );
      }
    }

    // Seed taxonomies
    const taxCount = await pgQuery<{ c: string }>(
      "SELECT COUNT(*)::text AS c FROM flexettle_blog_taxonomies"
    );
    if (Number(taxCount.rows[0]?.c ?? 0) === 0) {
      for (const t of buildSeedTaxonomies()) {
        await pgQuery(
          `INSERT INTO flexettle_blog_taxonomies (id, kind, name, slug, description, created_at)
           VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING`,
          [t.id, t.kind, t.name, t.slug, t.description, t.createdAt]
        );
      }
    }

    // Seed settings
    const defaultSettings = buildDefaultSettings();
    for (const [key, val] of Object.entries(defaultSettings)) {
      await pgQuery(
        `INSERT INTO flexettle_settings (key, value, updated_by, updated_at)
         VALUES ($1,$2,'system',NOW()) ON CONFLICT (key) DO NOTHING`,
        [key, JSON.stringify(val)]
      );
    }

    // Remove legacy Twitter/X link from stored site_global socials if still present
    await pgQuery(
      `UPDATE flexettle_settings
       SET value = value #- '{socials,twitter}', updated_at = NOW()
       WHERE key = 'site_global' AND value->'socials' ? 'twitter'`
    );

    // Index media if empty
    const mediaCount = await pgQuery<{ c: string }>(
      "SELECT COUNT(*)::text AS c FROM flexettle_media"
    );
    if (Number(mediaCount.rows[0]?.c ?? 0) === 0) {
      const assets = await discoverInitialMedia();
      for (const a of assets) {
        await pgQuery(
          `INSERT INTO flexettle_media (
            id, filename, original_name, url, mime_type, size_bytes, width, height,
            alt_text, caption, title, is_featured, folder, uploaded_by, created_at, updated_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
          ON CONFLICT DO NOTHING`,
          [
            a.id,
            a.filename,
            a.originalName,
            a.url,
            a.mimeType,
            a.sizeBytes,
            a.width,
            a.height,
            a.altText,
            a.caption,
            a.title,
            a.isFeatured,
            a.folder,
            a.uploadedBy,
            a.createdAt,
            a.updatedAt,
          ]
        );
      }
    }
    return;
  }

  // Local JSON dev fallback initialization (best-effort writable)
  const ensureSeed = async <T>(file: string, factory: () => T | Promise<T>) => {
    const existing = await readLocalStore<T>(file);
    if (existing !== null) return;
    try {
      const value = await factory();
      await writeLocalStore(file, value);
    } catch {
      // ignore on read-only build step
    }
  };

  await ensureSeed(FILES.users, () => [buildDefaultAdminUser()]);
  await ensureSeed(FILES.sessions, () => [] as SessionRecord[]);
  await ensureSeed(FILES.properties, () => PROPERTIES);
  await ensureSeed(FILES.pages, () => buildSeedPages());
  await ensureSeed(FILES.blogs, () => buildInitialBlogs());
  await ensureSeed(FILES.taxonomies, () => buildSeedTaxonomies());
  await ensureSeed(FILES.media, () => discoverInitialMedia());
  await ensureSeed(FILES.redirects, () => buildSeedRedirects());
  await ensureSeed(FILES.notFound, () => [] as NotFoundLog[]);
  await ensureSeed(FILES.settings, () => buildDefaultSettings());
  await ensureSeed(FILES.inquiries, () => [] as InquiryRecord[]);
  await ensureSeed(FILES.revisions, () => [] as RevisionRecord[]);
  await ensureSeed(FILES.backups, () => [] as BackupRecord[]);
  await ensureSeed(FILES.audit, () => [] as AuditLogRecord[]);
}

setInitRunner(initializeStorage);

// ---------- Helper: Strip passwordHash ----------

export function toPublicUser(u: CmsUserRecord): CmsUser {
  const { passwordHash: _omit, ...safe } = u;
  void _omit;
  return safe;
}

// ============================================================================
// 1. USERS & SESSIONS REPOSITORY
// ============================================================================

function mapUserRow(r: Record<string, unknown>): CmsUserRecord {
  return {
    id: String(r.id),
    username: String(r.username),
    email: String(r.email),
    fullName: String(r.full_name),
    passwordHash: String(r.password_hash),
    role: r.role as UserRole,
    isActive: Boolean(r.is_active),
    lastLoginAt: r.last_login_at ? new Date(String(r.last_login_at)).toISOString() : null,
    createdAt: new Date(String(r.created_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
  };
}

export async function listUsers(): Promise<CmsUser[]> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery("SELECT * FROM flexettle_users ORDER BY created_at ASC");
    return res.rows.map((r) => toPublicUser(mapUserRow(r)));
  }
  const all = (await readLocalStore<CmsUserRecord[]>(FILES.users)) ?? [
    buildDefaultAdminUser(),
  ];
  return all.map(toPublicUser);
}

export async function findUserByUsernameOrEmail(
  identifier: string
): Promise<CmsUserRecord | null> {
  await ensureDbReady();
  const clean = identifier.trim().toLowerCase();
  if (hasPostgres()) {
    const res = await pgQuery(
      "SELECT * FROM flexettle_users WHERE LOWER(username) = $1 OR LOWER(email) = $1 LIMIT 1",
      [clean]
    );
    return res.rows[0] ? mapUserRow(res.rows[0]) : null;
  }
  const all = (await readLocalStore<CmsUserRecord[]>(FILES.users)) ?? [
    buildDefaultAdminUser(),
  ];
  return (
    all.find(
      (u) =>
        u.username.toLowerCase() === clean || u.email.toLowerCase() === clean
    ) ?? null
  );
}

export async function findUserById(id: string): Promise<CmsUserRecord | null> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery("SELECT * FROM flexettle_users WHERE id = $1 LIMIT 1", [
      id,
    ]);
    return res.rows[0] ? mapUserRow(res.rows[0]) : null;
  }
  const all = (await readLocalStore<CmsUserRecord[]>(FILES.users)) ?? [
    buildDefaultAdminUser(),
  ];
  return all.find((u) => u.id === id) ?? null;
}

export async function createUser(input: {
  username: string;
  email: string;
  fullName: string;
  passwordHash: string;
  role: UserRole;
  isActive?: boolean;
}): Promise<CmsUser> {
  await ensureDbReady();
  const now = new Date().toISOString();
  const record: CmsUserRecord = {
    id: createEntityId("usr"),
    username: input.username.trim(),
    email: input.email.trim().toLowerCase(),
    fullName: input.fullName.trim(),
    passwordHash: input.passwordHash,
    role: input.role,
    isActive: input.isActive ?? true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  };

  if (hasPostgres()) {
    await pgQuery(
      `INSERT INTO flexettle_users (id, username, email, full_name, password_hash, role, is_active, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        record.id,
        record.username,
        record.email,
        record.fullName,
        record.passwordHash,
        record.role,
        record.isActive,
        record.createdAt,
        record.updatedAt,
      ]
    );
    return toPublicUser(record);
  }

  const all = (await readLocalStore<CmsUserRecord[]>(FILES.users)) ?? [
    buildDefaultAdminUser(),
  ];
  if (
    all.some(
      (u) =>
        u.username.toLowerCase() === record.username.toLowerCase() ||
        u.email.toLowerCase() === record.email.toLowerCase()
    )
  ) {
    throw new Error("A user with that username or email already exists.");
  }
  all.push(record);
  await writeLocalStore(FILES.users, all);
  return toPublicUser(record);
}

export async function updateUser(
  id: string,
  patch: Partial<{
    username: string;
    email: string;
    fullName: string;
    passwordHash: string;
    role: UserRole;
    isActive: boolean;
    lastLoginAt: string | null;
  }>
): Promise<CmsUser | null> {
  await ensureDbReady();
  const existing = await findUserById(id);
  if (!existing) return null;

  const updated: CmsUserRecord = {
    ...existing,
    ...patch,
    username: patch.username ? patch.username.trim() : existing.username,
    email: patch.email ? patch.email.trim().toLowerCase() : existing.email,
    fullName: patch.fullName ? patch.fullName.trim() : existing.fullName,
    updatedAt: new Date().toISOString(),
  };

  if (hasPostgres()) {
    await pgQuery(
      `UPDATE flexettle_users
       SET username=$2, email=$3, full_name=$4, password_hash=$5, role=$6, is_active=$7, last_login_at=$8, updated_at=$9
       WHERE id=$1`,
      [
        id,
        updated.username,
        updated.email,
        updated.fullName,
        updated.passwordHash,
        updated.role,
        updated.isActive,
        updated.lastLoginAt,
        updated.updatedAt,
      ]
    );
    return toPublicUser(updated);
  }

  const all = (await readLocalStore<CmsUserRecord[]>(FILES.users)) ?? [];
  const next = all.map((u) => (u.id === id ? updated : u));
  await writeLocalStore(FILES.users, next);
  return toPublicUser(updated);
}

export async function countActiveAdmins(): Promise<number> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery<{ c: string }>(
      "SELECT COUNT(*)::text AS c FROM flexettle_users WHERE role = 'admin' AND is_active = TRUE"
    );
    return Number(res.rows[0]?.c ?? 0);
  }
  const all = (await readLocalStore<CmsUserRecord[]>(FILES.users)) ?? [];
  return all.filter((u) => u.role === "admin" && u.isActive).length;
}

export async function deleteUser(id: string): Promise<boolean> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery("DELETE FROM flexettle_users WHERE id = $1", [id]);
    return (res.rowCount ?? 0) > 0;
  }
  const all = (await readLocalStore<CmsUserRecord[]>(FILES.users)) ?? [];
  const next = all.filter((u) => u.id !== id);
  if (next.length === all.length) return false;
  await writeLocalStore(FILES.users, next);
  // cascade sessions
  const sessions = (await readLocalStore<SessionRecord[]>(FILES.sessions)) ?? [];
  await writeLocalStore(
    FILES.sessions,
    sessions.filter((s) => s.userId !== id)
  );
  return true;
}

export async function createSession(
  tokenHash: string,
  userId: string,
  expiresAt: string
): Promise<void> {
  await ensureDbReady();
  const now = new Date().toISOString();
  if (hasPostgres()) {
    await pgQuery(
      `INSERT INTO flexettle_sessions (token_hash, user_id, expires_at, created_at)
       VALUES ($1,$2,$3,$4)`,
      [tokenHash, userId, expiresAt, now]
    );
    // Prune expired sessions opportunistically
    await pgQuery("DELETE FROM flexettle_sessions WHERE expires_at < NOW()").catch(
      () => {}
    );
    return;
  }

  const sessions = (await readLocalStore<SessionRecord[]>(FILES.sessions)) ?? [];
  const active = sessions.filter((s) => Date.parse(s.expiresAt) > Date.now());
  active.push({ tokenHash, userId, expiresAt, createdAt: now });
  await writeLocalStore(FILES.sessions, active);
}

export async function findSessionUser(tokenHash: string): Promise<CmsUser | null> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery(
      `SELECT u.* FROM flexettle_sessions s
       JOIN flexettle_users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.expires_at > NOW() AND u.is_active = TRUE
       LIMIT 1`,
      [tokenHash]
    );
    return res.rows[0] ? toPublicUser(mapUserRow(res.rows[0])) : null;
  }

  const sessions = (await readLocalStore<SessionRecord[]>(FILES.sessions)) ?? [];
  const match = sessions.find(
    (s) => s.tokenHash === tokenHash && Date.parse(s.expiresAt) > Date.now()
  );
  if (!match) return null;
  const user = await findUserById(match.userId);
  if (!user || !user.isActive) return null;
  return toPublicUser(user);
}

export async function deleteSession(tokenHash: string): Promise<void> {
  await ensureDbReady();
  if (hasPostgres()) {
    await pgQuery("DELETE FROM flexettle_sessions WHERE token_hash = $1", [
      tokenHash,
    ]);
    return;
  }
  const sessions = (await readLocalStore<SessionRecord[]>(FILES.sessions)) ?? [];
  await writeLocalStore(
    FILES.sessions,
    sessions.filter((s) => s.tokenHash !== tokenHash)
  );
}

// ============================================================================
// 2. PAGES REPOSITORY
// ============================================================================

function mapPageRow(r: Record<string, unknown>): PageRecord {
  return {
    id: String(r.id),
    slug: String(r.slug),
    parentId: r.parent_id ? String(r.parent_id) : null,
    title: String(r.title),
    pageType: r.page_type as PageRecord["pageType"],
    status: r.status as PageRecord["status"],
    sortOrder: Number(r.sort_order ?? 0),
    content: (r.content as PageRecord["content"]) ?? { sections: [] },
    seo: r.seo as PageRecord["seo"],
    schemas: Array.isArray(r.schemas) ? (r.schemas as PageRecord["schemas"]) : [],
    customHead: String(r.custom_head ?? ""),
    customFooter: String(r.custom_footer ?? ""),
    sitemapInclude: Boolean(r.sitemap_include),
    sitemapPriority: Number(r.sitemap_priority ?? 0.8),
    sitemapChangeFreq: String(
      r.sitemap_changefreq ?? "weekly"
    ) as PageRecord["sitemapChangeFreq"],
    isDeletable: Boolean(r.is_deletable),
    publishedAt: r.published_at ? new Date(String(r.published_at)).toISOString() : null,
    createdBy: r.created_by ? String(r.created_by) : null,
    updatedBy: r.updated_by ? String(r.updated_by) : null,
    createdAt: new Date(String(r.created_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
  };
}

export async function listPages(): Promise<PageRecord[]> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery(
      "SELECT * FROM flexettle_pages ORDER BY sort_order ASC, created_at ASC"
    );
    return res.rows.map(mapPageRow);
  }
  const pages = (await readLocalStore<PageRecord[]>(FILES.pages)) ?? buildSeedPages();
  return [...pages].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getPageById(id: string): Promise<PageRecord | null> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery("SELECT * FROM flexettle_pages WHERE id = $1 LIMIT 1", [
      id,
    ]);
    return res.rows[0] ? mapPageRow(res.rows[0]) : null;
  }
  const pages = await listPages();
  return pages.find((p) => p.id === id) ?? null;
}

export async function getPageBySlug(slug: string): Promise<PageRecord | null> {
  await ensureDbReady();
  const normalized = normalizePagePath(slug);
  if (hasPostgres()) {
    const res = await pgQuery(
      "SELECT * FROM flexettle_pages WHERE slug = $1 LIMIT 1",
      [normalized]
    );
    return res.rows[0] ? mapPageRow(res.rows[0]) : null;
  }
  const pages = await listPages();
  return pages.find((p) => normalizePagePath(p.slug) === normalized) ?? null;
}

export async function upsertPage(page: PageRecord): Promise<PageRecord> {
  await ensureDbReady();
  const normalized: PageRecord = {
    ...page,
    slug: normalizePagePath(page.slug),
    updatedAt: new Date().toISOString(),
    publishedAt:
      page.status === "published"
        ? page.publishedAt || new Date().toISOString()
        : page.publishedAt,
  };

  if (hasPostgres()) {
    await pgQuery(
      `INSERT INTO flexettle_pages (
        id, slug, parent_id, title, page_type, status, sort_order, content, seo, schemas,
        custom_head, custom_footer, sitemap_include, sitemap_priority, sitemap_changefreq,
        is_deletable, published_at, created_by, updated_by, created_at, updated_at
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21
      )
      ON CONFLICT (id) DO UPDATE SET
        slug = EXCLUDED.slug,
        parent_id = EXCLUDED.parent_id,
        title = EXCLUDED.title,
        page_type = EXCLUDED.page_type,
        status = EXCLUDED.status,
        sort_order = EXCLUDED.sort_order,
        content = EXCLUDED.content,
        seo = EXCLUDED.seo,
        schemas = EXCLUDED.schemas,
        custom_head = EXCLUDED.custom_head,
        custom_footer = EXCLUDED.custom_footer,
        sitemap_include = EXCLUDED.sitemap_include,
        sitemap_priority = EXCLUDED.sitemap_priority,
        sitemap_changefreq = EXCLUDED.sitemap_changefreq,
        is_deletable = EXCLUDED.is_deletable,
        published_at = EXCLUDED.published_at,
        updated_by = EXCLUDED.updated_by,
        updated_at = EXCLUDED.updated_at`,
      [
        normalized.id,
        normalized.slug,
        normalized.parentId,
        normalized.title,
        normalized.pageType,
        normalized.status,
        normalized.sortOrder,
        JSON.stringify(normalized.content),
        JSON.stringify(normalized.seo),
        JSON.stringify(normalized.schemas),
        normalized.customHead,
        normalized.customFooter,
        normalized.sitemapInclude,
        normalized.sitemapPriority,
        normalized.sitemapChangeFreq,
        normalized.isDeletable,
        normalized.publishedAt,
        normalized.createdBy,
        normalized.updatedBy,
        normalized.createdAt,
        normalized.updatedAt,
      ]
    );
    return normalized;
  }

  const all = await listPages();
  const idx = all.findIndex((p) => p.id === normalized.id);
  const next =
    idx >= 0
      ? all.map((p) => (p.id === normalized.id ? normalized : p))
      : [...all, normalized];
  await writeLocalStore(FILES.pages, next);
  return normalized;
}

export async function deletePage(id: string): Promise<boolean> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery("DELETE FROM flexettle_pages WHERE id = $1", [id]);
    return (res.rowCount ?? 0) > 0;
  }
  const all = await listPages();
  const next = all
    .filter((p) => p.id !== id)
    .map((p) => (p.parentId === id ? { ...p, parentId: null } : p));
  if (next.length === all.length) return false;
  await writeLocalStore(FILES.pages, next);
  return true;
}

// ============================================================================
// 3. PROPERTIES REPOSITORY
// ============================================================================

export async function listProperties(): Promise<PropertyItem[]> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery<{ data: PropertyItem }>(
      "SELECT data FROM flexettle_properties ORDER BY sort_order ASC, slug ASC"
    );
    return res.rows.map((r) => r.data);
  }
  const local = await readLocalStore<PropertyItem[]>(FILES.properties);
  return local && Array.isArray(local) ? local : PROPERTIES;
}

export async function saveProperty(
  property: PropertyItem,
  previousSlug?: string,
  actor?: { username: string; role: string }
): Promise<PropertyItem> {
  await ensureDbReady();
  const normalized: PropertyItem = {
    ...property,
    availabilityLabel: property.availability
      .map((m) => (m === "rent" ? "Rent" : m === "buy" ? "Buy" : "Managed"))
      .join(" · "),
    heroImage: property.gallery[0] ?? property.heroImage,
  };

  if (hasPostgres()) {
    if (previousSlug && previousSlug !== normalized.slug) {
      await pgQuery("DELETE FROM flexettle_properties WHERE slug = $1", [
        previousSlug,
      ]);
    }
    await pgQuery(
      `INSERT INTO flexettle_properties (slug, sort_order, data, updated_at)
       VALUES ($1,$2,$3,NOW())
       ON CONFLICT (slug) DO UPDATE SET
         sort_order = EXCLUDED.sort_order,
         data = EXCLUDED.data,
         updated_at = NOW()`,
      [normalized.slug, normalized.id || 999, JSON.stringify(normalized)]
    );
  } else {
    const list = await listProperties();
    const targetSlug = previousSlug || normalized.slug;
    const idx = list.findIndex((p) => p.slug === targetSlug);
    let next: PropertyItem[];
    if (idx >= 0) {
      next = [...list];
      next[idx] = normalized;
    } else {
      const nextId = list.reduce((max, p) => Math.max(max, p.id || 0), 0) + 1;
      next = [{ ...normalized, id: normalized.id || nextId }, ...list];
    }
    await writeLocalStore(FILES.properties, next);
  }

  // Sync corresponding page record in flexettle_pages
  const oldPageSlug = previousSlug ? `/properties/${previousSlug}` : null;
  const newPageSlug = `/properties/${normalized.slug}`;
  const existingPage =
    (oldPageSlug ? await getPageBySlug(oldPageSlug) : null) ??
    (await getPageBySlug(newPageSlug));

  const now = new Date().toISOString();
  if (existingPage) {
    await upsertPage({
      ...existingPage,
      slug: newPageSlug,
      title: normalized.name,
      content: {
        ...existingPage.content,
        h1: normalized.name,
        intro: normalized.shortDescription,
      },
      updatedBy: actor?.username ?? existingPage.updatedBy,
    });
  } else {
    await upsertPage({
      id: `page_prop_${normalized.slug}`,
      slug: newPageSlug,
      parentId: "page_properties",
      title: normalized.name,
      pageType: "property",
      status: "published",
      sortOrder: 250,
      content: {
        heroEyebrow: `${normalized.type} · ${normalized.corridor}`,
        h1: normalized.name,
        intro: normalized.shortDescription,
        sections: [],
      },
      seo: createDefaultSeo(
        `${normalized.name} — Property Detail View | Flexettle`,
        normalized.shortDescription,
        newPageSlug,
        "website",
        normalized.heroImage.src
      ),
      schemas: [],
      customHead: "",
      customFooter: "",
      sitemapInclude: true,
      sitemapPriority: 0.8,
      sitemapChangeFreq: "weekly",
      isDeletable: false,
      publishedAt: now,
      createdBy: actor?.username ?? "admin",
      updatedBy: actor?.username ?? "admin",
      createdAt: now,
      updatedAt: now,
    });
  }

  return normalized;
}

export async function removeProperty(slug: string): Promise<boolean> {
  await ensureDbReady();
  let removed = false;
  if (hasPostgres()) {
    const res = await pgQuery("DELETE FROM flexettle_properties WHERE slug = $1", [
      slug,
    ]);
    removed = (res.rowCount ?? 0) > 0;
  } else {
    const list = await listProperties();
    const next = list.filter((p) => p.slug !== slug);
    if (next.length !== list.length) {
      await writeLocalStore(FILES.properties, next);
      removed = true;
    }
  }
  if (removed) {
    const page = await getPageBySlug(`/properties/${slug}`);
    if (page) await deletePage(page.id);
  }
  return removed;
}

// ============================================================================
// 4. BLOGS & TAXONOMIES REPOSITORY (with Scheduled Auto-Promotion)
// ============================================================================

export async function listBlogs(
  options: { includeDrafts?: boolean } = {}
): Promise<BlogPost[]> {
  await ensureDbReady();
  const { includeDrafts = false } = options;
  let posts: BlogPost[];

  if (hasPostgres()) {
    const res = await pgQuery<{ data: BlogPost }>(
      "SELECT data FROM flexettle_blogs ORDER BY publish_date DESC"
    );
    posts = res.rows.map((r) => r.data);
  } else {
    const local = await readLocalStore<BlogPost[]>(FILES.blogs);
    posts = local && Array.isArray(local) ? local : buildInitialBlogs();
  }

  // Lazy auto-promote scheduled posts whose scheduledAt <= NOW()
  const nowMs = Date.now();
  const dueToPromote = posts.filter(
    (p) => p.status === "scheduled" && isBlogPubliclyLive(p, nowMs)
  );
  if (dueToPromote.length > 0) {
    for (const due of dueToPromote) {
      const promoted: BlogPost = {
        ...due,
        status: "published",
        publishedAt: due.scheduledAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await saveBlog(promoted, due.slug).catch(() => {});
      posts = posts.map((p) => (p.slug === due.slug ? promoted : p));
    }
  }

  const filtered = includeDrafts
    ? posts
    : posts.filter((p) => isBlogPubliclyLive(p, nowMs));

  return filtered.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return (b.publishDate || "").localeCompare(a.publishDate || "");
  });
}

export async function saveBlog(
  post: BlogPost,
  previousSlug?: string
): Promise<BlogPost> {
  await ensureDbReady();
  const now = new Date().toISOString();
  const normalized: BlogPost = {
    ...post,
    categories:
      post.categories && post.categories.length > 0
        ? post.categories
        : post.category
          ? [post.category]
          : [],
    publishedAt:
      post.status === "published"
        ? post.publishedAt || `${post.publishDate || now.slice(0, 10)}T09:00:00.000Z`
        : post.publishedAt ?? null,
    updatedAt: post.updatedAt || now,
  };

  if (hasPostgres()) {
    if (previousSlug && previousSlug !== normalized.slug) {
      await pgQuery("DELETE FROM flexettle_blogs WHERE slug = $1", [previousSlug]);
    }
    await pgQuery(
      `INSERT INTO flexettle_blogs (slug, status, scheduled_at, publish_date, published_at, data, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (slug) DO UPDATE SET
         status = EXCLUDED.status,
         scheduled_at = EXCLUDED.scheduled_at,
         publish_date = EXCLUDED.publish_date,
         published_at = EXCLUDED.published_at,
         data = EXCLUDED.data,
         updated_at = EXCLUDED.updated_at`,
      [
        normalized.slug,
        normalized.status,
        normalized.scheduledAt ?? null,
        normalized.publishDate,
        normalized.publishedAt ?? null,
        JSON.stringify(normalized),
        normalized.updatedAt,
      ]
    );
    return normalized;
  }

  const all = (await readLocalStore<BlogPost[]>(FILES.blogs)) ?? buildInitialBlogs();
  const target = previousSlug || normalized.slug;
  const idx = all.findIndex((b) => b.slug === target);
  const next =
    idx >= 0
      ? all.map((b, i) => (i === idx ? normalized : b))
      : [normalized, ...all];
  await writeLocalStore(FILES.blogs, next);
  return normalized;
}

export async function removeBlog(slug: string): Promise<boolean> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery("DELETE FROM flexettle_blogs WHERE slug = $1", [slug]);
    return (res.rowCount ?? 0) > 0;
  }
  const all = (await readLocalStore<BlogPost[]>(FILES.blogs)) ?? [];
  const next = all.filter((b) => b.slug !== slug);
  if (next.length === all.length) return false;
  await writeLocalStore(FILES.blogs, next);
  return true;
}

export async function listTaxonomies(
  kind?: "category" | "tag"
): Promise<TaxonomyTerm[]> {
  await ensureDbReady();
  let items: TaxonomyTerm[];
  if (hasPostgres()) {
    const res = kind
      ? await pgQuery(
          "SELECT * FROM flexettle_blog_taxonomies WHERE kind = $1 ORDER BY name ASC",
          [kind]
        )
      : await pgQuery("SELECT * FROM flexettle_blog_taxonomies ORDER BY kind, name ASC");
    items = res.rows.map((r) => ({
      id: String(r.id),
      kind: r.kind as "category" | "tag",
      name: String(r.name),
      slug: String(r.slug),
      description: String(r.description ?? ""),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  } else {
    const all =
      (await readLocalStore<TaxonomyTerm[]>(FILES.taxonomies)) ??
      buildSeedTaxonomies();
    items = kind ? all.filter((t) => t.kind === kind) : all;
  }
  return items;
}

export async function createTaxonomy(input: {
  kind: "category" | "tag";
  name: string;
  description?: string;
}): Promise<TaxonomyTerm> {
  await ensureDbReady();
  const cleanName = input.name.trim();
  const slug = slugify(cleanName);
  const term: TaxonomyTerm = {
    id: createEntityId(input.kind === "category" ? "cat" : "tag"),
    kind: input.kind,
    name: cleanName,
    slug,
    description: (input.description ?? "").trim(),
    createdAt: new Date().toISOString(),
  };

  if (hasPostgres()) {
    await pgQuery(
      `INSERT INTO flexettle_blog_taxonomies (id, kind, name, slug, description, created_at)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [term.id, term.kind, term.name, term.slug, term.description, term.createdAt]
    );
    return term;
  }

  const all = await listTaxonomies();
  if (all.some((t) => t.kind === term.kind && t.slug === term.slug)) {
    throw new Error(`A ${term.kind} named "${cleanName}" already exists.`);
  }
  all.push(term);
  await writeLocalStore(FILES.taxonomies, all);
  return term;
}

export async function deleteTaxonomy(id: string): Promise<boolean> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery(
      "DELETE FROM flexettle_blog_taxonomies WHERE id = $1",
      [id]
    );
    return (res.rowCount ?? 0) > 0;
  }
  const all = await listTaxonomies();
  const next = all.filter((t) => t.id !== id);
  if (next.length === all.length) return false;
  await writeLocalStore(FILES.taxonomies, next);
  return true;
}

// ============================================================================
// 5. MEDIA LIBRARY REPOSITORY + USAGE INSPECTOR
// ============================================================================

function mapMediaRow(r: Record<string, unknown>): MediaAsset {
  return {
    id: String(r.id),
    filename: String(r.filename),
    originalName: String(r.original_name),
    url: String(r.url),
    mimeType: String(r.mime_type),
    sizeBytes: Number(r.size_bytes ?? 0),
    width: r.width != null ? Number(r.width) : null,
    height: r.height != null ? Number(r.height) : null,
    altText: String(r.alt_text ?? ""),
    caption: String(r.caption ?? ""),
    title: String(r.title ?? ""),
    isFeatured: Boolean(r.is_featured),
    folder: String(r.folder ?? "uploads"),
    uploadedBy: r.uploaded_by ? String(r.uploaded_by) : null,
    createdAt: new Date(String(r.created_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
  };
}

export async function listMedia(): Promise<MediaAsset[]> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery(
      "SELECT * FROM flexettle_media ORDER BY created_at DESC"
    );
    return res.rows.map(mapMediaRow);
  }
  const all =
    (await readLocalStore<MediaAsset[]>(FILES.media)) ??
    (await discoverInitialMedia());
  return all;
}

export async function getMediaById(id: string): Promise<MediaAsset | null> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery("SELECT * FROM flexettle_media WHERE id = $1 LIMIT 1", [
      id,
    ]);
    return res.rows[0] ? mapMediaRow(res.rows[0]) : null;
  }
  const all = await listMedia();
  return all.find((m) => m.id === id) ?? null;
}

export async function upsertMedia(asset: MediaAsset): Promise<MediaAsset> {
  await ensureDbReady();
  const normalized: MediaAsset = {
    ...asset,
    updatedAt: new Date().toISOString(),
  };

  if (hasPostgres()) {
    await pgQuery(
      `INSERT INTO flexettle_media (
        id, filename, original_name, url, mime_type, size_bytes, width, height,
        alt_text, caption, title, is_featured, folder, uploaded_by, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
      ON CONFLICT (id) DO UPDATE SET
        filename = EXCLUDED.filename,
        original_name = EXCLUDED.original_name,
        url = EXCLUDED.url,
        mime_type = EXCLUDED.mime_type,
        size_bytes = EXCLUDED.size_bytes,
        width = EXCLUDED.width,
        height = EXCLUDED.height,
        alt_text = EXCLUDED.alt_text,
        caption = EXCLUDED.caption,
        title = EXCLUDED.title,
        is_featured = EXCLUDED.is_featured,
        folder = EXCLUDED.folder,
        updated_at = EXCLUDED.updated_at`,
      [
        normalized.id,
        normalized.filename,
        normalized.originalName,
        normalized.url,
        normalized.mimeType,
        normalized.sizeBytes,
        normalized.width,
        normalized.height,
        normalized.altText,
        normalized.caption,
        normalized.title,
        normalized.isFeatured,
        normalized.folder,
        normalized.uploadedBy,
        normalized.createdAt,
        normalized.updatedAt,
      ]
    );
    return normalized;
  }

  const all = await listMedia();
  const idx = all.findIndex((m) => m.id === normalized.id);
  const next =
    idx >= 0
      ? all.map((m) => (m.id === normalized.id ? normalized : m))
      : [normalized, ...all];
  await writeLocalStore(FILES.media, next);
  return normalized;
}

export async function deleteMedia(id: string): Promise<boolean> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery("DELETE FROM flexettle_media WHERE id = $1", [id]);
    return (res.rowCount ?? 0) > 0;
  }
  const all = await listMedia();
  const next = all.filter((m) => m.id !== id);
  if (next.length === all.length) return false;
  await writeLocalStore(FILES.media, next);
  return true;
}

export async function findMediaUsage(url: string): Promise<MediaUsageRef[]> {
  const [pages, properties, blogs, settings] = await Promise.all([
    listPages(),
    listProperties(),
    listBlogs({ includeDrafts: true }),
    getAllSettings(),
  ]);

  const refs: MediaUsageRef[] = [];
  for (const p of pages) {
    if (JSON.stringify(p).includes(url)) {
      refs.push({
        entityType: "page",
        entityId: p.id,
        label: `Page: ${p.title}`,
        urlPath: p.slug,
      });
    }
  }
  for (const prop of properties) {
    if (JSON.stringify(prop).includes(url)) {
      refs.push({
        entityType: "property",
        entityId: prop.slug,
        label: `Property: ${prop.name}`,
        urlPath: `/properties/${prop.slug}`,
      });
    }
  }
  for (const b of blogs) {
    if (JSON.stringify(b).includes(url)) {
      refs.push({
        entityType: "blog",
        entityId: b.slug,
        label: `Blog: ${b.title}`,
        urlPath: `/blogs/${b.slug}`,
      });
    }
  }
  if (JSON.stringify(settings).includes(url)) {
    refs.push({
      entityType: "settings",
      entityId: "site_global",
      label: "Website Settings (Global OG / Testimonials)",
    });
  }
  return refs;
}

export async function replaceMediaUrlReferences(
  oldUrl: string,
  newUrl: string
): Promise<void> {
  if (!oldUrl || !newUrl || oldUrl === newUrl) return;
  const [pages, properties, blogs, settings] = await Promise.all([
    listPages(),
    listProperties(),
    listBlogs({ includeDrafts: true }),
    getAllSettings(),
  ]);

  for (const p of pages) {
    const serialized = JSON.stringify(p);
    if (serialized.includes(oldUrl)) {
      await upsertPage(JSON.parse(serialized.split(oldUrl).join(newUrl)));
    }
  }
  for (const prop of properties) {
    const serialized = JSON.stringify(prop);
    if (serialized.includes(oldUrl)) {
      await saveProperty(JSON.parse(serialized.split(oldUrl).join(newUrl)), prop.slug);
    }
  }
  for (const b of blogs) {
    const serialized = JSON.stringify(b);
    if (serialized.includes(oldUrl)) {
      await saveBlog(JSON.parse(serialized.split(oldUrl).join(newUrl)), b.slug);
    }
  }
  if (settings.site_global.defaultOgImage === oldUrl) {
    await saveSetting(
      "site_global",
      { ...settings.site_global, defaultOgImage: newUrl },
      "media-rename"
    );
  }
}

// ============================================================================
// 6. REDIRECTS & 404 LOGS REPOSITORY
// ============================================================================

function mapRedirectRow(r: Record<string, unknown>): RedirectRule {
  return {
    id: String(r.id),
    sourcePath: String(r.source_path),
    targetUrl: String(r.target_url),
    statusCode: Number(r.status_code) === 302 ? 302 : 301,
    isActive: Boolean(r.is_active),
    hits: Number(r.hits ?? 0),
    notes: String(r.notes ?? ""),
    createdBy: r.created_by ? String(r.created_by) : null,
    createdAt: new Date(String(r.created_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
  };
}

export async function listRedirects(): Promise<RedirectRule[]> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery(
      "SELECT * FROM flexettle_redirects ORDER BY created_at DESC"
    );
    return res.rows.map(mapRedirectRow);
  }
  return (await readLocalStore<RedirectRule[]>(FILES.redirects)) ?? [];
}

export async function findActiveRedirectByPath(
  pathname: string
): Promise<RedirectRule | null> {
  await ensureDbReady();
  const normalized = normalizePagePath(pathname);
  if (hasPostgres()) {
    const res = await pgQuery(
      "SELECT * FROM flexettle_redirects WHERE source_path = $1 AND is_active = TRUE LIMIT 1",
      [normalized]
    );
    return res.rows[0] ? mapRedirectRow(res.rows[0]) : null;
  }
  const all = (await readLocalStore<RedirectRule[]>(FILES.redirects)) ?? [];
  return (
    all.find(
      (r) => r.isActive && normalizePagePath(r.sourcePath) === normalized
    ) ?? null
  );
}

export async function getActiveRedirectMap(): Promise<Map<string, RedirectRule>> {
  const all = await listRedirects();
  const map = new Map<string, RedirectRule>();
  for (const rule of all) {
    if (rule.isActive) {
      map.set(normalizePagePath(rule.sourcePath), rule);
    }
  }
  redirectCache = { map, loadedAt: Date.now() };
  return map;
}

export async function upsertRedirect(rule: RedirectRule): Promise<RedirectRule> {
  await ensureDbReady();
  const normalized: RedirectRule = {
    ...rule,
    sourcePath: normalizePagePath(rule.sourcePath),
    targetUrl: rule.targetUrl.trim().startsWith("http")
      ? rule.targetUrl.trim()
      : normalizePagePath(rule.targetUrl),
    updatedAt: new Date().toISOString(),
  };

  if (hasPostgres()) {
    await pgQuery(
      `INSERT INTO flexettle_redirects (id, source_path, target_url, status_code, is_active, hits, notes, created_by, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (id) DO UPDATE SET
         source_path = EXCLUDED.source_path,
         target_url = EXCLUDED.target_url,
         status_code = EXCLUDED.status_code,
         is_active = EXCLUDED.is_active,
         notes = EXCLUDED.notes,
         updated_at = EXCLUDED.updated_at`,
      [
        normalized.id,
        normalized.sourcePath,
        normalized.targetUrl,
        normalized.statusCode,
        normalized.isActive,
        normalized.hits,
        normalized.notes,
        normalized.createdBy,
        normalized.createdAt,
        normalized.updatedAt,
      ]
    );
  } else {
    const all = await listRedirects();
    const idx = all.findIndex((r) => r.id === normalized.id);
    const next =
      idx >= 0
        ? all.map((r) => (r.id === normalized.id ? normalized : r))
        : [normalized, ...all];
    await writeLocalStore(FILES.redirects, next);
  }
  invalidateRedirectCache();
  return normalized;
}

export async function deleteRedirect(id: string): Promise<boolean> {
  await ensureDbReady();
  let ok = false;
  if (hasPostgres()) {
    const res = await pgQuery("DELETE FROM flexettle_redirects WHERE id = $1", [
      id,
    ]);
    ok = (res.rowCount ?? 0) > 0;
  } else {
    const all = await listRedirects();
    const next = all.filter((r) => r.id !== id);
    if (next.length !== all.length) {
      await writeLocalStore(FILES.redirects, next);
      ok = true;
    }
  }
  if (ok) invalidateRedirectCache();
  return ok;
}

export async function incrementRedirectHit(id: string): Promise<void> {
  try {
    await ensureDbReady();
    if (hasPostgres()) {
      await pgQuery(
        "UPDATE flexettle_redirects SET hits = hits + 1 WHERE id = $1",
        [id]
      );
      return;
    }
    const all = await listRedirects();
    const next = all.map((r) => (r.id === id ? { ...r, hits: r.hits + 1 } : r));
    await writeLocalStore(FILES.redirects, next);
  } catch {
    // non-fatal
  }
}

function map404Row(r: Record<string, unknown>): NotFoundLog {
  return {
    id: String(r.id),
    path: String(r.path),
    hitCount: Number(r.hit_count ?? 1),
    lastReferrer: String(r.last_referrer ?? ""),
    lastUserAgent: String(r.last_user_agent ?? ""),
    status: r.status as NotFoundLog["status"],
    redirectId: r.redirect_id ? String(r.redirect_id) : null,
    firstSeenAt: new Date(String(r.first_seen_at)).toISOString(),
    lastSeenAt: new Date(String(r.last_seen_at)).toISOString(),
  };
}

const NOISE_404_REGEX =
  /^\/(_next|api|favicon\.ico|apple-touch-icon|manifest\.json|robots\.txt|sitemap\.xml)|\.(map|ico|png|jpg|jpeg|webp|svg|gif|css|js|woff2?|ttf)$/i;

export async function recordNotFoundHit(input: {
  path: string;
  referrer?: string;
  userAgent?: string;
}): Promise<void> {
  const raw = (input.path || "").split("?")[0].trim();
  if (!raw || raw === "/" || NOISE_404_REGEX.test(raw)) return;
  const cleanPath = raw.startsWith("/") ? raw.replace(/\/+$/, "") || "/" : `/${raw}`;

  try {
    await ensureDbReady();
    const now = new Date().toISOString();
    const ref = (input.referrer || "").slice(0, 500);
    const ua = (input.userAgent || "").slice(0, 500);

    if (hasPostgres()) {
      await pgQuery(
        `INSERT INTO flexettle_404_logs (id, path, hit_count, last_referrer, last_user_agent, status, first_seen_at, last_seen_at)
         VALUES ($1,$2,1,$3,$4,'open',$5,$5)
         ON CONFLICT (path) DO UPDATE SET
           hit_count = flexettle_404_logs.hit_count + 1,
           last_referrer = CASE WHEN EXCLUDED.last_referrer <> '' THEN EXCLUDED.last_referrer ELSE flexettle_404_logs.last_referrer END,
           last_user_agent = CASE WHEN EXCLUDED.last_user_agent <> '' THEN EXCLUDED.last_user_agent ELSE flexettle_404_logs.last_user_agent END,
           last_seen_at = EXCLUDED.last_seen_at`,
        [createEntityId("nf"), cleanPath, ref, ua, now]
      );
      return;
    }

    const all = (await readLocalStore<NotFoundLog[]>(FILES.notFound)) ?? [];
    const idx = all.findIndex((item) => item.path === cleanPath);
    if (idx >= 0) {
      all[idx] = {
        ...all[idx],
        hitCount: all[idx].hitCount + 1,
        lastReferrer: ref || all[idx].lastReferrer,
        lastUserAgent: ua || all[idx].lastUserAgent,
        lastSeenAt: now,
      };
    } else {
      all.unshift({
        id: createEntityId("nf"),
        path: cleanPath,
        hitCount: 1,
        lastReferrer: ref,
        lastUserAgent: ua,
        status: "open",
        redirectId: null,
        firstSeenAt: now,
        lastSeenAt: now,
      });
    }
    await writeLocalStore(FILES.notFound, all);
  } catch {
    // non-fatal during SSR 404 render
  }
}

export async function listNotFoundLogs(): Promise<NotFoundLog[]> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery(
      "SELECT * FROM flexettle_404_logs ORDER BY hit_count DESC, last_seen_at DESC"
    );
    return res.rows.map(map404Row);
  }
  const all = (await readLocalStore<NotFoundLog[]>(FILES.notFound)) ?? [];
  return [...all].sort((a, b) => b.hitCount - a.hitCount);
}

export async function updateNotFoundLog(
  id: string,
  patch: Partial<Pick<NotFoundLog, "status" | "redirectId">>
): Promise<NotFoundLog | null> {
  await ensureDbReady();
  if (hasPostgres()) {
    const existingRes = await pgQuery(
      "SELECT * FROM flexettle_404_logs WHERE id = $1 LIMIT 1",
      [id]
    );
    if (!existingRes.rows[0]) return null;
    const current = map404Row(existingRes.rows[0]);
    const nextStatus = patch.status ?? current.status;
    const nextRedirect =
      patch.redirectId !== undefined ? patch.redirectId : current.redirectId;
    await pgQuery(
      "UPDATE flexettle_404_logs SET status = $2, redirect_id = $3 WHERE id = $1",
      [id, nextStatus, nextRedirect]
    );
    return { ...current, status: nextStatus, redirectId: nextRedirect };
  }

  const all = await listNotFoundLogs();
  const idx = all.findIndex((item) => item.id === id);
  if (idx < 0) return null;
  all[idx] = { ...all[idx], ...patch };
  await writeLocalStore(FILES.notFound, all);
  return all[idx];
}

export async function deleteNotFoundLog(id: string): Promise<boolean> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery("DELETE FROM flexettle_404_logs WHERE id = $1", [
      id,
    ]);
    return (res.rowCount ?? 0) > 0;
  }
  const all = await listNotFoundLogs();
  const next = all.filter((item) => item.id !== id);
  if (next.length === all.length) return false;
  await writeLocalStore(FILES.notFound, next);
  return true;
}

// ============================================================================
// 7. SETTINGS REPOSITORY
// ============================================================================

export async function getAllSettings(): Promise<SiteSettingsBundle> {
  await ensureDbReady();
  const defaults = buildDefaultSettings();

  if (hasPostgres()) {
    const res = await pgQuery<{ key: SettingsKey; value: unknown }>(
      "SELECT key, value FROM flexettle_settings"
    );
    const merged: SiteSettingsBundle = { ...defaults };
    for (const row of res.rows) {
      if (row.key in merged && row.value !== null && row.value !== undefined) {
        (merged as unknown as Record<string, unknown>)[row.key] = row.value;
      }
    }
    return merged;
  }

  const local = await readLocalStore<Partial<SiteSettingsBundle>>(FILES.settings);
  return {
    site_global: { ...defaults.site_global, ...(local?.site_global ?? {}) },
    navigation: { ...defaults.navigation, ...(local?.navigation ?? {}) },
    robots_txt: { ...defaults.robots_txt, ...(local?.robots_txt ?? {}) },
    tracking: { ...defaults.tracking, ...(local?.tracking ?? {}) },
    global_testimonials: local?.global_testimonials ?? defaults.global_testimonials,
    global_faqs: local?.global_faqs ?? defaults.global_faqs,
  };
}

export async function getSetting<K extends SettingsKey>(
  key: K
): Promise<SiteSettingsBundle[K]> {
  const all = await getAllSettings();
  return all[key];
}

export async function saveSetting<K extends SettingsKey>(
  key: K,
  value: SiteSettingsBundle[K],
  updatedBy: string
): Promise<SiteSettingsBundle[K]> {
  await ensureDbReady();
  if (hasPostgres()) {
    await pgQuery(
      `INSERT INTO flexettle_settings (key, value, updated_by, updated_at)
       VALUES ($1,$2,$3,NOW())
       ON CONFLICT (key) DO UPDATE SET
         value = EXCLUDED.value,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()`,
      [key, JSON.stringify(value), updatedBy]
    );
    return value;
  }

  const all = await getAllSettings();
  const next: SiteSettingsBundle = { ...all, [key]: value };
  await writeLocalStore(FILES.settings, next);
  return value;
}

// ============================================================================
// 8. INQUIRIES REPOSITORY
// ============================================================================

export async function createInquiry(
  input: Omit<InquiryRecord, "id" | "status" | "createdAt">
): Promise<InquiryRecord> {
  await ensureDbReady();
  const record: InquiryRecord = {
    id: createEntityId("inq"),
    ...input,
    status: "new",
    createdAt: new Date().toISOString(),
  };

  if (hasPostgres()) {
    await pgQuery(
      `INSERT INTO flexettle_inquiries (id, inquiry_type, full_name, email, phone, note, status, meta, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        record.id,
        record.inquiryType,
        record.fullName,
        record.email,
        record.phone,
        record.note,
        record.status,
        JSON.stringify(record.meta ?? {}),
        record.createdAt,
      ]
    );
    return record;
  }

  const all = (await readLocalStore<InquiryRecord[]>(FILES.inquiries)) ?? [];
  all.unshift(record);
  await writeLocalStore(FILES.inquiries, all);
  return record;
}

export async function listInquiries(): Promise<InquiryRecord[]> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery(
      "SELECT * FROM flexettle_inquiries ORDER BY created_at DESC"
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      inquiryType: r.inquiry_type as "partner" | "booking",
      fullName: String(r.full_name ?? ""),
      email: String(r.email ?? ""),
      phone: String(r.phone ?? ""),
      note: String(r.note ?? ""),
      status: r.status as InquiryRecord["status"],
      meta: (r.meta as Record<string, unknown>) ?? {},
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }
  return (await readLocalStore<InquiryRecord[]>(FILES.inquiries)) ?? [];
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryRecord["status"]
): Promise<boolean> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery(
      "UPDATE flexettle_inquiries SET status = $2 WHERE id = $1",
      [id, status]
    );
    return (res.rowCount ?? 0) > 0;
  }
  const all = await listInquiries();
  const idx = all.findIndex((i) => i.id === id);
  if (idx < 0) return false;
  all[idx] = { ...all[idx], status };
  await writeLocalStore(FILES.inquiries, all);
  return true;
}

// ============================================================================
// 9. REVISIONS, BACKUPS & AUDIT LOGS REPOSITORY
// ============================================================================

function mapRevisionRow(r: Record<string, unknown>): RevisionRecord {
  return {
    id: String(r.id),
    entityType: r.entity_type as RevisionEntityType,
    entityId: String(r.entity_id),
    versionNumber: Number(r.version_number),
    snapshot: r.snapshot,
    changeSummary: String(r.change_summary ?? ""),
    createdBy: r.created_by ? String(r.created_by) : null,
    createdByRole: r.created_by_role ? String(r.created_by_role) : null,
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

export async function recordRevision(input: {
  entityType: RevisionEntityType;
  entityId: string;
  snapshot: unknown;
  changeSummary: string;
  createdBy?: string | null;
  createdByRole?: string | null;
}): Promise<RevisionRecord> {
  await ensureDbReady();
  const now = new Date().toISOString();

  if (hasPostgres()) {
    const verRes = await pgQuery<{ max_ver: number | null }>(
      "SELECT MAX(version_number) AS max_ver FROM flexettle_revisions WHERE entity_type = $1 AND entity_id = $2",
      [input.entityType, input.entityId]
    );
    const versionNumber = Number(verRes.rows[0]?.max_ver ?? 0) + 1;
    const rev: RevisionRecord = {
      id: createEntityId("rev"),
      entityType: input.entityType,
      entityId: input.entityId,
      versionNumber,
      snapshot: input.snapshot,
      changeSummary: input.changeSummary,
      createdBy: input.createdBy ?? null,
      createdByRole: input.createdByRole ?? null,
      createdAt: now,
    };
    await pgQuery(
      `INSERT INTO flexettle_revisions (id, entity_type, entity_id, version_number, snapshot, change_summary, created_by, created_by_role, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        rev.id,
        rev.entityType,
        rev.entityId,
        rev.versionNumber,
        JSON.stringify(rev.snapshot),
        rev.changeSummary,
        rev.createdBy,
        rev.createdByRole,
        rev.createdAt,
      ]
    );
    return rev;
  }

  const all = (await readLocalStore<RevisionRecord[]>(FILES.revisions)) ?? [];
  const existing = all.filter(
    (r) => r.entityType === input.entityType && r.entityId === input.entityId
  );
  const versionNumber =
    existing.reduce((m, r) => Math.max(m, r.versionNumber), 0) + 1;
  const rev: RevisionRecord = {
    id: createEntityId("rev"),
    entityType: input.entityType,
    entityId: input.entityId,
    versionNumber,
    snapshot: input.snapshot,
    changeSummary: input.changeSummary,
    createdBy: input.createdBy ?? null,
    createdByRole: input.createdByRole ?? null,
    createdAt: now,
  };
  all.unshift(rev);
  await writeLocalStore(FILES.revisions, all.slice(0, 500));
  return rev;
}

export async function listRevisions(filters?: {
  entityType?: RevisionEntityType;
  entityId?: string;
  limit?: number;
}): Promise<RevisionRecord[]> {
  await ensureDbReady();
  const limit = filters?.limit ?? 100;
  if (hasPostgres()) {
    const clauses: string[] = [];
    const params: unknown[] = [];
    if (filters?.entityType) {
      params.push(filters.entityType);
      clauses.push(`entity_type = $${params.length}`);
    }
    if (filters?.entityId) {
      params.push(filters.entityId);
      clauses.push(`entity_id = $${params.length}`);
    }
    params.push(limit);
    const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await pgQuery(
      `SELECT * FROM flexettle_revisions ${where} ORDER BY created_at DESC, version_number DESC LIMIT $${params.length}`,
      params
    );
    return res.rows.map(mapRevisionRow);
  }

  let all = (await readLocalStore<RevisionRecord[]>(FILES.revisions)) ?? [];
  if (filters?.entityType) {
    all = all.filter((r) => r.entityType === filters.entityType);
  }
  if (filters?.entityId) {
    all = all.filter((r) => r.entityId === filters.entityId);
  }
  return all.slice(0, limit);
}

export async function getRevisionById(id: string): Promise<RevisionRecord | null> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery(
      "SELECT * FROM flexettle_revisions WHERE id = $1 LIMIT 1",
      [id]
    );
    return res.rows[0] ? mapRevisionRow(res.rows[0]) : null;
  }
  const all = (await readLocalStore<RevisionRecord[]>(FILES.revisions)) ?? [];
  return all.find((r) => r.id === id) ?? null;
}

export async function buildBackupPayload(): Promise<BackupPayload> {
  const [
    pages,
    properties,
    blogs,
    blogTaxonomies,
    media,
    redirects,
    notFoundLogs,
    settings,
    inquiries,
  ] = await Promise.all([
    listPages(),
    listProperties(),
    listBlogs({ includeDrafts: true }),
    listTaxonomies(),
    listMedia(),
    listRedirects(),
    listNotFoundLogs(),
    getAllSettings(),
    listInquiries(),
  ]);

  return {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    site: "flexettle",
    pages,
    properties,
    blogs,
    blogTaxonomies,
    media,
    redirects,
    notFoundLogs,
    settings,
    inquiries,
  };
}

export async function createBackupRecord(input: {
  label: string;
  backupType: BackupRecord["backupType"];
  createdBy: string | null;
}): Promise<BackupRecord> {
  await ensureDbReady();
  const payload = await buildBackupPayload();
  const jsonStr = JSON.stringify(payload);
  const record: BackupRecord = {
    id: createEntityId("bkp"),
    label: input.label.trim() || `Backup ${new Date().toISOString().slice(0, 16)}`,
    backupType: input.backupType,
    sizeBytes: Buffer.byteLength(jsonStr, "utf8"),
    payload,
    createdBy: input.createdBy,
    createdAt: new Date().toISOString(),
  };

  if (hasPostgres()) {
    await pgQuery(
      `INSERT INTO flexettle_backups (id, label, backup_type, size_bytes, payload, created_by, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        record.id,
        record.label,
        record.backupType,
        record.sizeBytes,
        jsonStr,
        record.createdBy,
        record.createdAt,
      ]
    );
    return record;
  }

  const all = (await readLocalStore<BackupRecord[]>(FILES.backups)) ?? [];
  all.unshift(record);
  await writeLocalStore(FILES.backups, all.slice(0, 25));
  return record;
}

export async function listBackups(includePayload = false): Promise<BackupRecord[]> {
  await ensureDbReady();
  if (hasPostgres()) {
    const cols = includePayload
      ? "*"
      : "id, label, backup_type, size_bytes, created_by, created_at";
    const res = await pgQuery(
      `SELECT ${cols} FROM flexettle_backups ORDER BY created_at DESC`
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      label: String(r.label),
      backupType: r.backup_type as BackupRecord["backupType"],
      sizeBytes: Number(r.size_bytes ?? 0),
      payload: includePayload ? (r.payload as BackupPayload) : undefined,
      createdBy: r.created_by ? String(r.created_by) : null,
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }

  const all = (await readLocalStore<BackupRecord[]>(FILES.backups)) ?? [];
  return includePayload
    ? all
    : all.map(({ payload: _omit, ...meta }) => {
        void _omit;
        return meta;
      });
}

export async function getBackupById(id: string): Promise<BackupRecord | null> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery(
      "SELECT * FROM flexettle_backups WHERE id = $1 LIMIT 1",
      [id]
    );
    if (!res.rows[0]) return null;
    const r = res.rows[0];
    return {
      id: String(r.id),
      label: String(r.label),
      backupType: r.backup_type as BackupRecord["backupType"],
      sizeBytes: Number(r.size_bytes ?? 0),
      payload: r.payload as BackupPayload,
      createdBy: r.created_by ? String(r.created_by) : null,
      createdAt: new Date(String(r.created_at)).toISOString(),
    };
  }
  const all = (await readLocalStore<BackupRecord[]>(FILES.backups)) ?? [];
  return all.find((b) => b.id === id) ?? null;
}

export async function deleteBackup(id: string): Promise<boolean> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery("DELETE FROM flexettle_backups WHERE id = $1", [id]);
    return (res.rowCount ?? 0) > 0;
  }
  const all = (await readLocalStore<BackupRecord[]>(FILES.backups)) ?? [];
  const next = all.filter((b) => b.id !== id);
  if (next.length === all.length) return false;
  await writeLocalStore(FILES.backups, next);
  return true;
}

export function validateBackupPayload(data: unknown): data is BackupPayload {
  if (!data || typeof data !== "object") return false;
  const obj = data as Partial<BackupPayload>;
  return (
    obj.version === "1.0" &&
    Array.isArray(obj.pages) &&
    Array.isArray(obj.properties) &&
    Array.isArray(obj.blogs) &&
    Array.isArray(obj.redirects) &&
    typeof obj.settings === "object" &&
    obj.settings !== null
  );
}

export async function restoreBackupPayload(
  payload: BackupPayload,
  actorUsername: string
): Promise<{ safetyBackupId: string }> {
  await ensureDbReady();
  // Always capture a pre_restore safety backup first
  const safety = await createBackupRecord({
    label: `Pre-Restore Safety Snapshot (${new Date().toISOString().slice(0, 16)})`,
    backupType: "pre_restore",
    createdBy: actorUsername,
  });

  if (hasPostgres()) {
    await pgTransaction(async (client) => {
      await client.query("DELETE FROM flexettle_404_logs");
      await client.query("DELETE FROM flexettle_redirects");
      await client.query("DELETE FROM flexettle_pages");
      await client.query("DELETE FROM flexettle_properties");
      await client.query("DELETE FROM flexettle_blogs");
      await client.query("DELETE FROM flexettle_blog_taxonomies");
      await client.query("DELETE FROM flexettle_media");
      await client.query("DELETE FROM flexettle_settings");

      const orderedPages = [
        ...payload.pages.filter((p) => !p.parentId),
        ...payload.pages.filter((p) => p.parentId),
      ];
      for (const p of orderedPages) {
        await client.query(
          `INSERT INTO flexettle_pages (
            id, slug, parent_id, title, page_type, status, sort_order, content, seo, schemas,
            custom_head, custom_footer, sitemap_include, sitemap_priority, sitemap_changefreq,
            is_deletable, published_at, created_by, updated_by, created_at, updated_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
          [
            p.id,
            p.slug,
            p.parentId,
            p.title,
            p.pageType,
            p.status,
            p.sortOrder,
            JSON.stringify(p.content),
            JSON.stringify(p.seo),
            JSON.stringify(p.schemas),
            p.customHead,
            p.customFooter,
            p.sitemapInclude,
            p.sitemapPriority,
            p.sitemapChangeFreq,
            p.isDeletable,
            p.publishedAt,
            p.createdBy,
            p.updatedBy,
            p.createdAt,
            p.updatedAt,
          ]
        );
      }

      for (let i = 0; i < payload.properties.length; i++) {
        const prop = payload.properties[i] as PropertyItem;
        await client.query(
          `INSERT INTO flexettle_properties (slug, sort_order, data, updated_at) VALUES ($1,$2,$3,NOW())`,
          [prop.slug, prop.id || i + 1, JSON.stringify(prop)]
        );
      }

      for (const b of payload.blogs) {
        await client.query(
          `INSERT INTO flexettle_blogs (slug, status, scheduled_at, publish_date, published_at, data, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [
            b.slug,
            b.status,
            b.scheduledAt ?? null,
            b.publishDate,
            b.publishedAt ?? null,
            JSON.stringify(b),
            b.updatedAt,
          ]
        );
      }

      for (const t of payload.blogTaxonomies ?? []) {
        await client.query(
          `INSERT INTO flexettle_blog_taxonomies (id, kind, name, slug, description, created_at)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [t.id, t.kind, t.name, t.slug, t.description, t.createdAt]
        );
      }

      for (const m of payload.media ?? []) {
        await client.query(
          `INSERT INTO flexettle_media (
            id, filename, original_name, url, mime_type, size_bytes, width, height,
            alt_text, caption, title, is_featured, folder, uploaded_by, created_at, updated_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
          [
            m.id,
            m.filename,
            m.originalName,
            m.url,
            m.mimeType,
            m.sizeBytes,
            m.width,
            m.height,
            m.altText,
            m.caption,
            m.title,
            m.isFeatured,
            m.folder,
            m.uploadedBy,
            m.createdAt,
            m.updatedAt,
          ]
        );
      }

      for (const r of payload.redirects ?? []) {
        await client.query(
          `INSERT INTO flexettle_redirects (id, source_path, target_url, status_code, is_active, hits, notes, created_by, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [
            r.id,
            r.sourcePath,
            r.targetUrl,
            r.statusCode,
            r.isActive,
            r.hits,
            r.notes,
            r.createdBy,
            r.createdAt,
            r.updatedAt,
          ]
        );
      }

      for (const nf of payload.notFoundLogs ?? []) {
        await client.query(
          `INSERT INTO flexettle_404_logs (id, path, hit_count, last_referrer, last_user_agent, status, redirect_id, first_seen_at, last_seen_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [
            nf.id,
            nf.path,
            nf.hitCount,
            nf.lastReferrer,
            nf.lastUserAgent,
            nf.status,
            nf.redirectId,
            nf.firstSeenAt,
            nf.lastSeenAt,
          ]
        );
      }

      for (const [k, v] of Object.entries(payload.settings)) {
        await client.query(
          `INSERT INTO flexettle_settings (key, value, updated_by, updated_at) VALUES ($1,$2,$3,NOW())`,
          [k, JSON.stringify(v), actorUsername]
        );
      }
    });
  } else {
    await writeLocalStore(FILES.pages, payload.pages);
    await writeLocalStore(FILES.properties, payload.properties);
    await writeLocalStore(FILES.blogs, payload.blogs);
    await writeLocalStore(FILES.taxonomies, payload.blogTaxonomies ?? []);
    await writeLocalStore(FILES.media, payload.media ?? []);
    await writeLocalStore(FILES.redirects, payload.redirects ?? []);
    await writeLocalStore(FILES.notFound, payload.notFoundLogs ?? []);
    await writeLocalStore(FILES.settings, payload.settings);
  }

  invalidateRedirectCache();
  return { safetyBackupId: safety.id };
}

export async function recordAuditLog(input: {
  userId?: string | null;
  username?: string | null;
  role?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown> | null;
}): Promise<void> {
  try {
    await ensureDbReady();
    const record: AuditLogRecord = {
      id: createEntityId("aud"),
      userId: input.userId ?? null,
      username: input.username ?? null,
      role: input.role ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      details: input.details ?? null,
      createdAt: new Date().toISOString(),
    };

    if (hasPostgres()) {
      await pgQuery(
        `INSERT INTO flexettle_audit_logs (id, user_id, username, role, action, entity_type, entity_id, details, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          record.id,
          record.userId,
          record.username,
          record.role,
          record.action,
          record.entityType,
          record.entityId,
          record.details ? JSON.stringify(record.details) : null,
          record.createdAt,
        ]
      );
      return;
    }

    const all = (await readLocalStore<AuditLogRecord[]>(FILES.audit)) ?? [];
    all.unshift(record);
    await writeLocalStore(FILES.audit, all.slice(0, 500));
  } catch {
    // non-fatal
  }
}

export async function listAuditLogs(limit = 100): Promise<AuditLogRecord[]> {
  await ensureDbReady();
  if (hasPostgres()) {
    const res = await pgQuery(
      "SELECT * FROM flexettle_audit_logs ORDER BY created_at DESC LIMIT $1",
      [limit]
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      userId: r.user_id ? String(r.user_id) : null,
      username: r.username ? String(r.username) : null,
      role: r.role ? String(r.role) : null,
      action: String(r.action),
      entityType: String(r.entity_type),
      entityId: r.entity_id ? String(r.entity_id) : null,
      details: (r.details as Record<string, unknown>) ?? null,
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }
  const all = (await readLocalStore<AuditLogRecord[]>(FILES.audit)) ?? [];
  return all.slice(0, limit);
}
