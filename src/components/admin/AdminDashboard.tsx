"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { PropertyItem } from "@/data/flexettle";
import type {
  BlogPost,
  CmsUser,
  PermissionCapability,
  SiteGlobalSettings,
} from "@/lib/cmsTypes";
import type { StorageBackendInfo } from "@/lib/cmsStore";
import { AdminBackupsRevisions } from "./AdminBackupsRevisions";
import { AdminBlogsManager } from "./AdminBlogsManager";
import { AdminMediaLibrary } from "./AdminMediaLibrary";
import { AdminPagesManager } from "./AdminPagesManager";
import { AdminPropertiesManager } from "./AdminPropertiesManager";
import { AdminSchemaManager } from "./AdminSchemaManager";
import { AdminSeoManager } from "./AdminSeoManager";
import { AdminSettingsManager } from "./AdminSettingsManager";
import { AdminTechnicalSeo } from "./AdminTechnicalSeo";
import { AdminTrackingManager } from "./AdminTrackingManager";
import { AdminUsersManager } from "./AdminUsersManager";

type AdminSectionId =
  | "pages"
  | "builder"
  | "properties"
  | "seo"
  | "schema"
  | "technical_seo"
  | "blogs"
  | "media"
  | "tracking"
  | "settings"
  | "users"
  | "backups";

interface NavItemDef {
  id: AdminSectionId;
  label: string;
  icon: string;
  requiredCap: PermissionCapability;
}

const SIDEBAR_ITEMS: NavItemDef[] = [
  { id: "pages", label: "Page Management", icon: "description", requiredCap: "pages.read" },
  { id: "builder", label: "Page Builder", icon: "dashboard_customize", requiredCap: "pages.read" },
  { id: "properties", label: "Properties", icon: "apartment", requiredCap: "properties.read" },
  { id: "seo", label: "SEO Management", icon: "travel_explore", requiredCap: "seo.read" },
  { id: "schema", label: "Schema Management", icon: "data_object", requiredCap: "schema.read" },
  { id: "technical_seo", label: "Technical SEO", icon: "build", requiredCap: "technical_seo.read" },
  { id: "blogs", label: "Blog Management", icon: "article", requiredCap: "blogs.read" },
  { id: "media", label: "Media Library", icon: "photo_library", requiredCap: "media.read" },
  { id: "tracking", label: "Tracking & Integrations", icon: "analytics", requiredCap: "tracking.read" },
  { id: "settings", label: "Website Settings", icon: "tune", requiredCap: "settings.read" },
  { id: "users", label: "Users & Permissions", icon: "group", requiredCap: "users.manage" },
  { id: "backups", label: "Backup & Revisions", icon: "history", requiredCap: "revisions.read" },
];

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialUser: CmsUser | null;
  initialCapabilities: PermissionCapability[];
  storageInfo: StorageBackendInfo;
  initialSiteGlobal: SiteGlobalSettings;
}

export function AdminDashboard({
  initialAuthenticated,
  initialUser,
  initialCapabilities,
  storageInfo,
  initialSiteGlobal,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [user, setUser] = useState<CmsUser | null>(initialUser);
  const [capabilitiesList, setCapabilitiesList] =
    useState<PermissionCapability[]>(initialCapabilities);
  const [siteGlobal, setSiteGlobal] =
    useState<SiteGlobalSettings>(initialSiteGlobal);

  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [section, setSection] = useState<AdminSectionId>("pages");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);

  const capabilities = useMemo(
    () => new Set<PermissionCapability>(capabilitiesList),
    [capabilitiesList]
  );

  const visibleNavItems = useMemo(
    () => SIDEBAR_ITEMS.filter((item) => capabilities.has(item.requiredCap)),
    [capabilities]
  );

  const loadCoreData = useCallback(async () => {
    const [pRes, bRes, sRes] = await Promise.all([
      fetch("/api/admin/properties", { cache: "no-store" }),
      fetch("/api/admin/blogs", { cache: "no-store" }),
      fetch("/api/admin/settings", { cache: "no-store" }),
    ]);
    if (pRes.status === 401 || bRes.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (pRes.ok) {
      const pj = (await pRes.json()) as { properties?: PropertyItem[] };
      if (pj.properties) setProperties(pj.properties);
    }
    if (bRes.ok) {
      const bj = (await bRes.json()) as { blogs?: BlogPost[] };
      if (bj.blogs) setBlogs(bj.blogs);
    }
    if (sRes.ok) {
      const sj = (await sRes.json()) as {
        settings?: { site_global?: SiteGlobalSettings };
      };
      if (sj.settings?.site_global) setSiteGlobal(sj.settings.site_global);
    }
  }, []);

  useEffect(() => {
    if (authenticated) void loadCoreData();
  }, [authenticated, loadCoreData]);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        user?: CmsUser;
        capabilities?: PermissionCapability[];
        error?: string;
      };
      if (!res.ok || !json.ok || !json.user) {
        setLoginError(json.error || "Invalid credentials.");
        return;
      }
      setUser(json.user);
      setCapabilitiesList(json.capabilities || []);
      setAuthenticated(true);
      setLoginPass("");
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setUser(null);
    setCapabilitiesList([]);
  };

  if (!authenticated || !user) {
    return (
      <main className="flex-1 min-h-screen bg-light-surface-container-low flex items-center justify-center px-5 py-section-lg">
        <div className="w-full max-w-md bg-light-surface border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-lg shadow-ambient">
          <div className="flex flex-col gap-2">
            <div className="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-[22px]"
                aria-hidden="true"
              >
                admin_panel_settings
              </span>
            </div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Flexettle CMS &amp; SEO Portal
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Sign in with your Admin, SEO Manager, or Editor account to manage
              pages, properties, blogs, schema, and technical SEO.
            </p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">
                Username or Email
              </span>
              <input
                type="text"
                autoComplete="username"
                required
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="admin"
                className="w-full px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">
                Password
              </span>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
              />
            </label>

            {loginError && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-md bg-light-error-container text-light-on-error-container font-body text-body-sm font-medium"
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="mt-1 inline-flex items-center justify-center gap-2 px-5 py-3 min-h-11 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]">
                lock_open
              </span>
              <span>{loggingIn ? "Signing In..." : "Sign In"}</span>
            </button>
          </form>
        </div>
      </main>
    );
  }

  const roleBadgeLabel =
    user.role === "admin"
      ? "Admin"
      : user.role === "seo_manager"
        ? "SEO Manager"
        : "Editor";

  return (
    <div className="min-h-screen flex flex-col bg-light-surface-container-low">
      {/* Global Noindex Alert Banner */}
      {siteGlobal.discourageSearchEngines && (
        <div className="bg-light-error text-light-on-error px-5 py-2 text-center font-label text-label-md">
          ⚠ WARNING: Sitewide Search Engine Indexing is DISABLED (noindex active
          across all pages). Turn off in Technical SEO → Indexing Controls when
          ready for production.
        </div>
      )}

      {/* Top Admin Header Bar */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Toggle admin sidebar"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden w-10 h-10 rounded border border-light-outline-variant inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">
              {mobileMenuOpen ? "close" : "menu"}
            </span>
          </button>
          <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]">
              domain
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-md leading-none text-light-on-surface">
              FLEXETTLE CMS
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-light-on-surface-variant">
              {storageInfo.dataDriver === "postgres"
                ? "PostgreSQL 18 · Live"
                : "Local JSON Dev Store"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
            <span>{user.username}</span>
            <span>·</span>
            <span>{roleBadgeLabel}</span>
          </span>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant hover:border-light-primary font-label text-label-sm text-light-primary"
          >
            <span className="hidden sm:inline">View Site</span>
            <span className="material-symbols-outlined text-[16px]">
              open_in_new
            </span>
          </Link>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant hover:border-light-primary font-label text-label-sm text-light-on-surface"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex relative">
        {/* Persistent Left Sidebar (Collapsible on Mobile) */}
        <aside
          className={`${
            mobileMenuOpen ? "block fixed inset-y-16 left-0 z-40 shadow-ambient" : "hidden"
          } lg:block w-64 shrink-0 bg-light-surface border-r border-light-outline-variant overflow-y-auto`}
        >
          <nav
            aria-label="Admin Control Center Navigation"
            className="p-3 flex flex-col gap-1"
          >
            {visibleNavItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded flex items-center gap-2.5 font-label text-label-md transition-colors ${
                    active
                      ? "bg-light-primary text-light-on-primary"
                      : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {section === "pages" && (
            <AdminPagesManager
              capabilities={capabilities}
              siteUrl={siteGlobal.siteUrl}
            />
          )}
          {section === "builder" && (
            <AdminPagesManager
              capabilities={capabilities}
              initialTab="content"
              siteUrl={siteGlobal.siteUrl}
            />
          )}
          {section === "properties" && (
            <AdminPropertiesManager
              properties={properties}
              onRefresh={loadCoreData}
            />
          )}
          {section === "seo" && (
            <AdminSeoManager
              capabilities={capabilities}
              siteUrl={siteGlobal.siteUrl}
            />
          )}
          {section === "schema" && (
            <AdminSchemaManager
              capabilities={capabilities}
              siteUrl={siteGlobal.siteUrl}
            />
          )}
          {section === "technical_seo" && (
            <AdminTechnicalSeo capabilities={capabilities} />
          )}
          {section === "blogs" && (
            <AdminBlogsManager
              blogs={blogs}
              capabilities={capabilities}
              siteGlobal={siteGlobal}
              onRefresh={loadCoreData}
            />
          )}
          {section === "media" && (
            <AdminMediaLibrary capabilities={capabilities} />
          )}
          {section === "tracking" && (
            <AdminTrackingManager
              capabilities={capabilities}
              username={user.username}
            />
          )}
          {section === "settings" && (
            <AdminSettingsManager capabilities={capabilities} />
          )}
          {section === "users" && <AdminUsersManager />}
          {section === "backups" && (
            <AdminBackupsRevisions capabilities={capabilities} />
          )}
        </main>
      </div>
    </div>
  );
}
