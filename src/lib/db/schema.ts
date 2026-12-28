import { pgQuery } from "./client";

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS flexettle_users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'seo_manager', 'editor')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flexettle_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES flexettle_users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_flexettle_sessions_user ON flexettle_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_flexettle_sessions_expires ON flexettle_sessions(expires_at);

CREATE TABLE IF NOT EXISTS flexettle_properties (
  slug TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 999,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flexettle_pages (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  parent_id TEXT REFERENCES flexettle_pages(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  page_type TEXT NOT NULL CHECK (page_type IN ('system', 'service', 'property', 'custom')),
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'unpublished')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  content JSONB NOT NULL,
  seo JSONB NOT NULL,
  schemas JSONB NOT NULL DEFAULT '[]'::jsonb,
  custom_head TEXT NOT NULL DEFAULT '',
  custom_footer TEXT NOT NULL DEFAULT '',
  sitemap_include BOOLEAN NOT NULL DEFAULT TRUE,
  sitemap_priority NUMERIC(2,1) NOT NULL DEFAULT 0.8,
  sitemap_changefreq TEXT NOT NULL DEFAULT 'weekly',
  is_deletable BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ,
  created_by TEXT,
  updated_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_flexettle_pages_status ON flexettle_pages(status);
CREATE INDEX IF NOT EXISTS idx_flexettle_pages_parent ON flexettle_pages(parent_id);

CREATE TABLE IF NOT EXISTS flexettle_blogs (
  slug TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'scheduled', 'unpublished')),
  scheduled_at TIMESTAMPTZ,
  publish_date TEXT NOT NULL DEFAULT '',
  published_at TIMESTAMPTZ,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE flexettle_blogs ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published';
ALTER TABLE flexettle_blogs ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMPTZ;
ALTER TABLE flexettle_blogs ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS flexettle_blog_taxonomies (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('category', 'tag')),
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(kind, slug)
);

CREATE TABLE IF NOT EXISTS flexettle_media (
  id TEXT PRIMARY KEY,
  filename TEXT UNIQUE NOT NULL,
  original_name TEXT NOT NULL,
  url TEXT UNIQUE NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  width INTEGER,
  height INTEGER,
  alt_text TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  folder TEXT NOT NULL DEFAULT 'uploads',
  uploaded_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flexettle_redirects (
  id TEXT PRIMARY KEY,
  source_path TEXT UNIQUE NOT NULL,
  target_url TEXT NOT NULL,
  status_code INTEGER NOT NULL CHECK (status_code IN (301, 302)),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  hits INTEGER NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT '',
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flexettle_404_logs (
  id TEXT PRIMARY KEY,
  path TEXT UNIQUE NOT NULL,
  hit_count INTEGER NOT NULL DEFAULT 1,
  last_referrer TEXT NOT NULL DEFAULT '',
  last_user_agent TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'redirected', 'ignored')),
  redirect_id TEXT REFERENCES flexettle_redirects(id) ON DELETE SET NULL,
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flexettle_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flexettle_inquiries (
  id TEXT PRIMARY KEY,
  inquiry_type TEXT NOT NULL CHECK (inquiry_type IN ('partner', 'booking')),
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'contacted', 'archived')),
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flexettle_revisions (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('page', 'blog', 'property', 'settings', 'redirect')),
  entity_id TEXT NOT NULL,
  version_number INTEGER NOT NULL,
  snapshot JSONB NOT NULL,
  change_summary TEXT NOT NULL DEFAULT '',
  created_by TEXT,
  created_by_role TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_flexettle_revisions_entity ON flexettle_revisions(entity_type, entity_id, version_number DESC);

CREATE TABLE IF NOT EXISTS flexettle_backups (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  backup_type TEXT NOT NULL CHECK (backup_type IN ('manual', 'pre_restore', 'scheduled')),
  size_bytes INTEGER NOT NULL DEFAULT 0,
  payload JSONB NOT NULL,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flexettle_audit_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  username TEXT,
  role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_flexettle_audit_created ON flexettle_audit_logs(created_at DESC);
`;

export async function runMigrations(): Promise<void> {
  await pgQuery(SCHEMA_SQL);
}
