"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { PropertyItem } from "@/data/flexettle";
import type { BlogPost } from "@/lib/cmsTypes";
import type { StorageBackendInfo } from "@/lib/cmsStore";
import { AdminPropertiesManager } from "./AdminPropertiesManager";
import { AdminBlogsManager } from "./AdminBlogsManager";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialUsername: string | null;
  storageInfo: StorageBackendInfo;
}

export function AdminDashboard({
  initialAuthenticated,
  initialUsername,
  storageInfo,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [username, setUsername] = useState(initialUsername ?? "");
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [section, setSection] = useState<"properties" | "blogs">("properties");
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [pRes, bRes] = await Promise.all([
        fetch("/api/admin/properties", { cache: "no-store" }),
        fetch("/api/admin/blogs", { cache: "no-store" }),
      ]);
      if (pRes.status === 401 || bRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      const pJson = (await pRes.json()) as { properties?: PropertyItem[] };
      const bJson = (await bRes.json()) as { blogs?: BlogPost[] };
      if (pJson.properties) setProperties(pJson.properties);
      if (bJson.blogs) setBlogs(bJson.blogs);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      void loadAll();
    }
  }, [authenticated, loadAll]);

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
        username?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setLoginError(json.error || "Invalid credentials.");
        return;
      }
      setUsername(json.username || loginUser);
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
    setProperties([]);
    setBlogs([]);
  };

  if (!authenticated) {
    return (
      <main className="flex-1 bg-light-surface-container-low flex items-center justify-center px-gutter-lg py-section-lg">
        <div className="w-full max-w-md bg-light-surface border border-light-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-lg">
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
              Flexettle Admin Portal
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Sign in to manage live Gurgaon property listings, image galleries,
              and corporate real estate blogs.
            </p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">
                Username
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
                className="px-3.5 py-2.5 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm font-medium"
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="mt-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]">
                lock_open
              </span>
              <span>{loggingIn ? "Signing In..." : "Sign In to Admin"}</span>
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-light-surface-container-low flex flex-col">
      {/* Admin Sub-Navigation Bar */}
      <div className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-3 flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-lg">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-light-primary">
                dashboard
              </span>
              <span className="font-headline text-title-md text-light-on-surface">
                Admin CMS
              </span>
            </div>

            <nav
              aria-label="Admin sections"
              className="flex items-center gap-1"
            >
              <button
                type="button"
                onClick={() => setSection("properties")}
                className={
                  section === "properties"
                    ? "inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
                    : "inline-flex items-center gap-2 px-4 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-lg"
                }
              >
                <span className="material-symbols-outlined text-[18px]">
                  apartment
                </span>
                <span>Properties</span>
                <span className="px-1.5 py-0.5 rounded-full bg-light-surface/20 font-label text-label-sm tabular-nums">
                  {properties.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSection("blogs")}
                className={
                  section === "blogs"
                    ? "inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
                    : "inline-flex items-center gap-2 px-4 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-lg"
                }
              >
                <span className="material-symbols-outlined text-[18px]">
                  article
                </span>
                <span>Blogs</span>
                <span className="px-1.5 py-0.5 rounded-full bg-light-surface/20 font-label text-label-sm tabular-nums">
                  {blogs.length}
                </span>
              </button>
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
              {storageInfo.dataDriver === "supabase"
                ? "Cloud DB · Live Sync"
                : "Local JSON + WebP"}
            </span>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
            >
              <span>View Site</span>
              <span className="material-symbols-outlined text-[16px]">
                open_in_new
              </span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[16px]">
                logout
              </span>
              <span>Logout ({username})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section Content */}
      {loadingData && properties.length === 0 && blogs.length === 0 ? (
        <div className="max-w-7xl mx-auto px-gutter-lg py-section-lg font-body text-body-md text-light-on-surface-variant">
          Loading CMS records...
        </div>
      ) : section === "properties" ? (
        <AdminPropertiesManager
          properties={properties}
          onRefresh={loadAll}
        />
      ) : (
        <AdminBlogsManager blogs={blogs} onRefresh={loadAll} />
      )}
    </main>
  );
}
