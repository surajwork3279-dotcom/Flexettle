# Flexettle Enterprise CMS & Full SEO Platform — Coolify & Local Setup

## 1. Local Development (Zero Config)
- Start dev server: `npm run dev` (or `npx next dev -p 3001`)
- Visit `http://localhost:3000/admin`
- Default bootstrap Admin credentials: `admin` / `admin` (override via `ADMIN_USERNAME` and `ADMIN_PASSWORD`)
- When `DATABASE_URL` is unset locally, all 14 tables automatically persist to `./data/cms-*.json` and uploaded images optimize to WebP inside `./data/uploads/` (served via `/api/uploads/[filename]`).

## 2. Production on Coolify (Docker + PostgreSQL 18 + Persistent Volume)
1. **Attach PostgreSQL 18 Database:**
   Set environment variables in Coolify:
   - `DATABASE_URL=postgresql://user:pass@postgres-host:5432/flexettle`
   - `DATABASE_SSL=false` (set `true` if connecting over external SSL)
   - `NEXT_PUBLIC_SITE_URL=https://flexettle.com`
   - `ADMIN_USERNAME=admin`
   - `ADMIN_PASSWORD=<strong-password>`
   - `ADMIN_EMAIL=admin@flexettle.com`
   - `DATA_DIR=/app/data`
   - `FORCE_SECURE_COOKIE=true` (when served over HTTPS / Cloudflare Tunnel)

2. **Mount Persistent Storage Volume:**
   Mount a persistent Coolify volume to `/app/data` so uploaded media assets in `/app/data/uploads/` survive container redeploys.

3. **Zero Manual SQL Migrations Needed:**
   On first boot, `src/lib/db/schema.ts` and `src/lib/db/seed.ts` automatically create all 14 `flexettle_*` PostgreSQL tables idempotently (`CREATE TABLE IF NOT EXISTS`) and seed the default Admin account, all 17 properties, all existing Flexettle pages, blogs, taxonomies, media index, and default website settings without dropping existing data.

## 3. Automated E2E & SSR Verification
Run the full 11-suite production test script anytime:
```bash
npm run build
npx next start -p 3005 &
QA_BASE_URL=http://127.0.0.1:3005 node scripts/verify-cms-seo.mjs
```
