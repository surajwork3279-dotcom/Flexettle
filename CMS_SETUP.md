# Flexettle Admin CMS & Vercel Persistence Setup

## Local Development (Zero Config)
- Visit `http://localhost:3000/admin`
- Default login: `admin` / `admin`
- Changes automatically persist to `data/cms-properties.json` and `data/cms-blogs.json`, and uploaded images are compressed to WebP inside `public/images/uploads/` (served via `/api/uploads/[filename]`).

## Production on Vercel (Live Cloud Persistence)
Vercel serverless functions run on a read-only filesystem. To enable live editing and image uploads on your deployed Vercel site without redeploying:

1. **Set Admin Env Vars in Vercel Project Settings:**
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `ADMIN_SESSION_SECRET` (any long random string)

2. **Connect Supabase Postgres (Database):**
   Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel, then run this SQL once in Supabase SQL Editor:

   ```sql
   create table if not exists public.flexettle_properties (
     slug text primary key,
     sort_order integer not null default 999,
     data jsonb not null,
     updated_at timestamptz not null default now()
   );

   create table if not exists public.flexettle_blogs (
     slug text primary key,
     publish_date text not null default '',
     data jsonb not null,
     updated_at timestamptz not null default now()
   );
   ```

3. **Connect Image Storage (Choose One):**
   - **Vercel Blob (recommended on Vercel):** Enable Vercel Blob in your project to automatically populate `BLOB_READ_WRITE_TOKEN`.
   - **Supabase Storage:** Create a public bucket named `flexettle-media` (or set `SUPABASE_STORAGE_BUCKET`).
