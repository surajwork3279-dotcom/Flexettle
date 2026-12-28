"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  NotFoundLog,
  PermissionCapability,
  RedirectRule,
  RobotsTxtSettings,
  SitemapChangeFreq,
} from "@/lib/cmsTypes";
import type { RedirectGraphAnalysis } from "@/lib/seo/redirect-analyzer";

interface IndexingRow {
  kind: "page" | "blog";
  id: string;
  title: string;
  path: string;
  status: string;
  robotsIndex: "index" | "noindex";
  robotsFollow: "follow" | "nofollow";
  autoCanonical: boolean;
  sitemapInclude: boolean;
  sitemapPriority: number;
  sitemapChangeFreq: SitemapChangeFreq;
  inSitemap: boolean;
  exclusionReason: string;
}

export function AdminTechnicalSeo({
  capabilities,
}: {
  capabilities: Set<PermissionCapability>;
}) {
  const [tab, setTab] = useState<
    "robots" | "sitemap" | "redirects" | "404" | "indexing"
  >("redirects");
  const canWrite = capabilities.has("technical_seo.write");

  // Robots state
  const [robots, setRobots] = useState<RobotsTxtSettings | null>(null);
  const [robotsPreview, setRobotsPreview] = useState("");

  // Redirects state
  const [redirects, setRedirects] = useState<RedirectRule[]>([]);
  const [analysis, setAnalysis] = useState<RedirectGraphAnalysis | null>(null);
  const [newSrc, setNewSrc] = useState("");
  const [newTarget, setNewTarget] = useState("");
  const [newCode, setNewCode] = useState<301 | 302>(301);
  const [newNotes, setNewNotes] = useState("");

  // 404 state
  const [logs404, setLogs404] = useState<NotFoundLog[]>([]);
  const [filter404, setFilter404] = useState("all");
  const [redirect404Modal, setRedirect404Modal] = useState<{
    log: NotFoundLog;
    targetUrl: string;
    statusCode: 301 | 302;
  } | null>(null);

  // Indexing / Sitemap state
  const [discourageAll, setDiscourageAll] = useState(false);
  const [indexingItems, setIndexingItems] = useState<IndexingRow[]>([]);

  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const loadAll = useCallback(async () => {
    const [robRes, redRes, nfRes, idxRes] = await Promise.all([
      fetch("/api/admin/robots", { cache: "no-store" }),
      fetch("/api/admin/redirects", { cache: "no-store" }),
      fetch("/api/admin/404-logs", { cache: "no-store" }),
      fetch("/api/admin/indexing", { cache: "no-store" }),
    ]);
    if (robRes.ok) {
      const j = (await robRes.json()) as {
        robots?: RobotsTxtSettings;
        preview?: string;
      };
      if (j.robots) setRobots(j.robots);
      if (j.preview !== undefined) setRobotsPreview(j.preview);
    }
    if (redRes.ok) {
      const j = (await redRes.json()) as {
        redirects?: RedirectRule[];
        analysis?: RedirectGraphAnalysis;
      };
      setRedirects(j.redirects || []);
      setAnalysis(j.analysis || null);
    }
    if (nfRes.ok) {
      const j = (await nfRes.json()) as { logs?: NotFoundLog[] };
      setLogs404(j.logs || []);
    }
    if (idxRes.ok) {
      const j = (await idxRes.json()) as {
        discourageSearchEngines?: boolean;
        items?: IndexingRow[];
      };
      setDiscourageAll(Boolean(j.discourageSearchEngines));
      setIndexingItems(j.items || []);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const saveRobots = async () => {
    if (!robots) return;
    setMsg(null);
    const res = await fetch("/api/admin/robots", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(robots),
    });
    const j = (await res.json()) as {
      ok?: boolean;
      preview?: string;
      error?: string;
    };
    if (res.ok && j.ok) {
      setRobotsPreview(j.preview || "");
      setMsg({ type: "ok", text: "Saved live /robots.txt configuration." });
    } else {
      setMsg({ type: "err", text: j.error || "Failed to save robots.txt." });
    }
  };

  const createRedirect = async () => {
    setMsg(null);
    const res = await fetch("/api/admin/redirects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sourcePath: newSrc,
        targetUrl: newTarget,
        statusCode: newCode,
        notes: newNotes,
      }),
    });
    const j = (await res.json()) as {
      ok?: boolean;
      error?: string;
      chainWarning?: string[];
    };
    if (!res.ok || !j.ok) {
      setMsg({ type: "err", text: j.error || "Could not create redirect." });
      return;
    }
    setNewSrc("");
    setNewTarget("");
    setNewNotes("");
    await loadAll();
    setMsg({
      type: "ok",
      text: j.chainWarning
        ? `Redirect saved, but chain detected: ${j.chainWarning.join(" → ")}. Click "Flatten Chain" to optimize.`
        : "Redirect saved & active immediately!",
    });
  };

  const flattenChains = async (id?: string) => {
    setMsg(null);
    const res = await fetch("/api/admin/redirects/flatten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : {}),
    });
    const j = (await res.json()) as {
      ok?: boolean;
      flattenedCount?: number;
      error?: string;
    };
    if (res.ok && j.ok) {
      await loadAll();
      setMsg({
        type: "ok",
        text: `Flattened ${j.flattenedCount || 0} redirect chain(s).`,
      });
    } else {
      setMsg({ type: "err", text: j.error || "Flatten failed." });
    }
  };

  const deleteRedirectRule = async (id: string) => {
    await fetch(`/api/admin/redirects/${id}`, { method: "DELETE" });
    await loadAll();
  };

  const submit404Redirect = async () => {
    if (!redirect404Modal) return;
    setMsg(null);
    const res = await fetch(
      `/api/admin/404-logs/${redirect404Modal.log.id}/redirect`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUrl: redirect404Modal.targetUrl,
          statusCode: redirect404Modal.statusCode,
        }),
      }
    );
    const j = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !j.ok) {
      setMsg({ type: "err", text: j.error || "Redirect creation failed." });
      return;
    }
    setRedirect404Modal(null);
    await loadAll();
    setMsg({
      type: "ok",
      text: "1-Click Redirect created & 404 entry marked as redirected!",
    });
  };

  const updateIndexingRow = async (
    item: IndexingRow,
    patch: Partial<IndexingRow>
  ) => {
    const res = await fetch("/api/admin/indexing", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        updateItem: {
          kind: item.kind,
          id: item.id,
          robotsIndex: patch.robotsIndex ?? item.robotsIndex,
          robotsFollow: patch.robotsFollow ?? item.robotsFollow,
          sitemapInclude: patch.sitemapInclude ?? item.sitemapInclude,
          sitemapPriority: patch.sitemapPriority ?? item.sitemapPriority,
          sitemapChangeFreq: patch.sitemapChangeFreq ?? item.sitemapChangeFreq,
        },
      }),
    });
    if (res.ok) await loadAll();
  };

  const toggleGlobalIndexing = async (nextDiscourage: boolean) => {
    const res = await fetch("/api/admin/indexing", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ discourageSearchEngines: nextDiscourage }),
    });
    if (res.ok) {
      await loadAll();
      setMsg({
        type: "ok",
        text: nextDiscourage
          ? "Global Noindex ENABLED — search engines are now instructed not to index the site."
          : "Global Indexing ENABLED — site is indexable.",
      });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Technical SEO Suite
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Control live <code>/robots.txt</code>, dynamic{" "}
          <code>/sitemap.xml</code>, HTTP 301/302 Redirects with loop/chain
          protection, 404 Monitor, and global indexing.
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
            ["redirects", `Redirects (${redirects.length})`],
            [
              "404",
              `404 Monitor (${logs404.filter((l) => l.status === "open").length} open)`,
            ],
            ["robots", "Robots.txt"],
            ["sitemap", "XML Sitemap"],
            ["indexing", "Indexing Controls"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2.5 font-label text-label-md border-b-2 ${
              tab === id
                ? "border-light-primary text-light-primary"
                : "border-transparent text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: REDIRECTS */}
      {tab === "redirects" && (
        <div className="flex flex-col gap-4">
          {analysis && analysis.totalChains > 0 && (
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 flex flex-wrap items-center justify-between gap-3">
              <span className="font-label text-label-md">
                ⚠ {analysis.totalChains} redirect chain(s) detected. Flatten
                them into single-hop 301 redirects for faster crawl speed.
              </span>
              {canWrite && (
                <button
                  type="button"
                  onClick={() => void flattenChains()}
                  className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                >
                  Detect &amp; Flatten All Chains
                </button>
              )}
            </div>
          )}

          {canWrite && (
            <div className="rounded-lg bg-light-surface border border-light-outline-variant p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <label className="md:col-span-4 flex flex-col gap-1">
                <span className="font-label text-label-sm">Source Path *</span>
                <input
                  type="text"
                  value={newSrc}
                  onChange={(e) => setNewSrc(e.target.value)}
                  placeholder="/old-url"
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
                />
              </label>
              <label className="md:col-span-4 flex flex-col gap-1">
                <span className="font-label text-label-sm">Target URL *</span>
                <input
                  type="text"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  placeholder="/properties or https://..."
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
                />
              </label>
              <label className="md:col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-sm">HTTP Code</span>
                <select
                  value={newCode}
                  onChange={(e) =>
                    setNewCode(Number(e.target.value) === 302 ? 302 : 301)
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                >
                  <option value={301}>301 Permanent</option>
                  <option value={302}>302 Temporary</option>
                </select>
              </label>
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={() => void createRedirect()}
                  className="w-full px-4 py-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary font-label text-label-md"
                >
                  Add Redirect
                </button>
              </div>
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Optional note (e.g. legacy campaign URL)"
                className="md:col-span-12 px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
              />
            </div>
          )}

          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="py-3 px-4">Source → Target</th>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Hits</th>
                  <th className="py-3 px-4">Health</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {redirects.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 px-4 text-center text-body-sm text-light-on-surface-variant"
                    >
                      No redirects configured yet.
                    </td>
                  </tr>
                ) : (
                  redirects.map((r) => {
                    const info = analysis?.items[r.id];
                    return (
                      <tr
                        key={r.id}
                        className="border-b last:border-b-0 border-light-outline-variant"
                      >
                        <td className="py-3 px-4 font-mono text-[12px]">
                          <div className="text-light-on-surface">
                            {r.sourcePath} →{" "}
                            <span className="text-light-primary">
                              {r.targetUrl}
                            </span>
                          </div>
                          {r.notes && (
                            <div className="font-body text-[11px] text-light-on-surface-variant">
                              {r.notes}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-label-sm">
                          {r.statusCode}
                        </td>
                        <td className="py-3 px-4 font-mono text-label-sm tabular-nums">
                          {r.hits}
                        </td>
                        <td className="py-3 px-4">
                          {info?.hasChain ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-label text-[11px]">
                              Chain: {info.chainPath.join(" → ")}
                            </span>
                          ) : info?.conflictsWithPublished ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-label text-[11px]">
                              Matches published page
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-[11px]">
                              Clean
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex gap-1.5">
                            {canWrite && info?.hasChain && (
                              <button
                                type="button"
                                onClick={() => void flattenChains(r.id)}
                                className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                              >
                                Flatten
                              </button>
                            )}
                            {canWrite && (
                              <button
                                type="button"
                                onClick={() => void deleteRedirectRule(r.id)}
                                className="px-2.5 py-1 rounded border border-light-error/30 text-light-error font-label text-label-sm"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: 404 MONITOR */}
      {tab === "404" && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            {["all", "open", "redirected", "ignored"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter404(st)}
                className={`px-3 py-1.5 rounded-full font-label text-label-sm capitalize ${
                  filter404 === st
                    ? "bg-light-primary text-light-on-primary"
                    : "bg-light-surface border border-light-outline-variant"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="py-3 px-4">404 Path</th>
                  <th className="py-3 px-4">Hits</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Last Seen</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {logs404
                  .filter((l) => filter404 === "all" || l.status === filter404)
                  .map((log) => (
                    <tr
                      key={log.id}
                      className="border-b last:border-b-0 border-light-outline-variant"
                    >
                      <td className="py-3 px-4 font-mono text-[12px] text-light-on-surface">
                        {log.path}
                        {log.lastReferrer && (
                          <div className="font-body text-[11px] text-light-on-surface-variant truncate max-w-md">
                            Ref: {log.lastReferrer}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-label-sm tabular-nums">
                        {log.hitCount}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm capitalize">
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[12px] text-light-on-surface-variant">
                        {new Date(log.lastSeenAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {canWrite && (
                          <div className="inline-flex gap-1.5">
                            {log.status !== "redirected" && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRedirect404Modal({
                                    log,
                                    targetUrl: "/",
                                    statusCode: 301,
                                  })
                                }
                                className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                              >
                                Create Redirect
                              </button>
                            )}
                            {log.status === "open" && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await fetch(`/api/admin/404-logs/${log.id}`, {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ status: "ignored" }),
                                  });
                                  await loadAll();
                                }}
                                className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-sm"
                              >
                                Ignore
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch(`/api/admin/404-logs/${log.id}`, {
                                  method: "DELETE",
                                });
                                await loadAll();
                              }}
                              className="px-2.5 py-1 rounded border border-light-error/30 text-light-error font-label text-label-sm"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ROBOTS.TXT */}
      {tab === "robots" && robots && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <select
                disabled={!canWrite}
                value={robots.mode}
                onChange={(e) =>
                  setRobots({
                    ...robots,
                    mode: e.target.value as "structured" | "raw",
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              >
                <option value="structured">Structured Crawler Rules</option>
                <option value="raw">Custom Raw robots.txt</option>
              </select>
              {canWrite && (
                <button
                  type="button"
                  onClick={() => void saveRobots()}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Save Live robots.txt
                </button>
              )}
            </div>

            {robots.mode === "structured" && (
              <div className="flex flex-col gap-2">
                {robots.crawlers.map((c, idx) => (
                  <div
                    key={c.userAgent}
                    className="p-3 rounded-md border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-3"
                  >
                    <label className="inline-flex items-center gap-2 font-mono text-label-md">
                      <input
                        type="checkbox"
                        disabled={!canWrite}
                        checked={c.enabled}
                        onChange={(e) => {
                          const next = [...robots.crawlers];
                          next[idx] = { ...c, enabled: e.target.checked };
                          setRobots({ ...robots, crawlers: next });
                        }}
                      />
                      <span>{c.userAgent}</span>
                    </label>
                    <span className="font-mono text-[11px] text-light-on-surface-variant">
                      Allow: {c.allow.join(", ")} · Disallow:{" "}
                      {c.disallow.join(", ")}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm">
                {robots.mode === "raw"
                  ? "Full Raw robots.txt Directives"
                  : "Additional Custom Rules (appended)"}
              </span>
              <textarea
                rows={6}
                disabled={!canWrite}
                value={robots.customRawRules}
                onChange={(e) =>
                  setRobots({ ...robots, customRawRules: e.target.value })
                }
                placeholder="User-Agent: *&#10;Disallow: /private/"
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-[12px]"
              />
            </label>
          </div>

          <div className="lg:col-span-5 rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-headline text-title-md">
                Live /robots.txt Preview
              </span>
              <a
                href="/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                Open /robots.txt ↗
              </a>
            </div>
            <pre className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-[11px] overflow-auto max-h-[55vh]">
              {robotsPreview}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 4: XML SITEMAP */}
      {tab === "sitemap" && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Included:{" "}
              <strong>{indexingItems.filter((i) => i.inSitemap).length}</strong>{" "}
              · Excluded:{" "}
              <strong>{indexingItems.filter((i) => !i.inSitemap).length}</strong>
            </span>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded border border-light-primary text-light-primary font-label text-label-sm"
            >
              Open Live /sitemap.xml ↗
            </a>
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="py-3 px-4">URL</th>
                  <th className="py-3 px-4">In Sitemap</th>
                  <th className="py-3 px-4">Include</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Freq</th>
                </tr>
              </thead>
              <tbody>
                {indexingItems.map((item) => (
                  <tr
                    key={`${item.kind}:${item.id}`}
                    className="border-b last:border-b-0 border-light-outline-variant"
                  >
                    <td className="py-2.5 px-4 font-mono text-[12px]">
                      {item.path}
                    </td>
                    <td className="py-2.5 px-4">
                      {item.inSitemap ? (
                        <span className="px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-[11px]">
                          Included
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-[11px]">
                          Excluded ({item.exclusionReason})
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="checkbox"
                        disabled={!canWrite}
                        checked={item.sitemapInclude}
                        onChange={(e) =>
                          void updateIndexingRow(item, {
                            sitemapInclude: e.target.checked,
                          })
                        }
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="1.0"
                        disabled={!canWrite}
                        defaultValue={item.sitemapPriority}
                        onBlur={(e) =>
                          void updateIndexingRow(item, {
                            sitemapPriority: Number(e.target.value) || 0.7,
                          })
                        }
                        className="w-16 px-2 py-1 rounded border border-light-outline-variant text-body-sm"
                      />
                    </td>
                    <td className="py-2.5 px-4">
                      <select
                        disabled={!canWrite}
                        value={item.sitemapChangeFreq}
                        onChange={(e) =>
                          void updateIndexingRow(item, {
                            sitemapChangeFreq: e.target
                              .value as SitemapChangeFreq,
                          })
                        }
                        className="px-2 py-1 rounded border border-light-outline-variant text-body-sm"
                      >
                        {["daily", "weekly", "monthly", "yearly"].map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: INDEXING CONTROLS */}
      {tab === "indexing" && (
        <div className="flex flex-col gap-4">
          <div className="rounded-lg bg-light-surface border border-light-outline-variant p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface">
                Global Search Engine Indexing Switch
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Enable &ldquo;Discourage Search Engines&rdquo; ONLY for staging
                or emergency maintenance (sets sitewide <code>noindex</code> and
                blocks <code>/robots.txt</code>).
              </p>
            </div>
            <button
              type="button"
              disabled={!canWrite}
              onClick={() => void toggleGlobalIndexing(!discourageAll)}
              className={`px-4 py-2 rounded font-label text-label-md ${
                discourageAll
                  ? "bg-light-error text-light-on-error"
                  : "bg-light-primary text-light-on-primary"
              }`}
            >
              {discourageAll
                ? "Sitewide NOINDEX Active (Click to Re-Enable Indexing)"
                : "Site Is Indexable (Click to Enable Global Noindex)"}
            </button>
          </div>

          <div className="rounded-lg bg-light-surface border border-light-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-label-sm uppercase text-light-on-surface-variant">
                  <th className="py-3 px-4">URL</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Robots Index</th>
                  <th className="py-3 px-4">Robots Follow</th>
                </tr>
              </thead>
              <tbody>
                {indexingItems.map((item) => (
                  <tr
                    key={`${item.kind}:${item.id}`}
                    className="border-b last:border-b-0 border-light-outline-variant"
                  >
                    <td className="py-2.5 px-4 font-mono text-[12px]">
                      {item.path}
                    </td>
                    <td className="py-2.5 px-4 text-body-sm capitalize">
                      {item.status}
                    </td>
                    <td className="py-2.5 px-4">
                      <select
                        disabled={!canWrite}
                        value={item.robotsIndex}
                        onChange={(e) =>
                          void updateIndexingRow(item, {
                            robotsIndex: e.target.value as "index" | "noindex",
                          })
                        }
                        className="px-2.5 py-1 rounded border border-light-outline-variant text-body-sm"
                      >
                        <option value="index">index</option>
                        <option value="noindex">noindex</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-4">
                      <select
                        disabled={!canWrite}
                        value={item.robotsFollow}
                        onChange={(e) =>
                          void updateIndexingRow(item, {
                            robotsFollow: e.target.value as
                              | "follow"
                              | "nofollow",
                          })
                        }
                        className="px-2.5 py-1 rounded border border-light-outline-variant text-body-sm"
                      >
                        <option value="follow">follow</option>
                        <option value="nofollow">nofollow</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 1-Click 404 Redirect Modal */}
      {redirect404Modal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-lg w-full p-6 flex flex-col gap-4 shadow-ambient">
            <h3 className="font-headline text-title-lg text-light-on-surface">
              Create 1-Click Redirect from 404
            </h3>
            <div className="font-mono text-body-sm bg-light-surface-container-low p-3 rounded border border-light-outline-variant">
              Source: {redirect404Modal.log.path}
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">
                Pick Existing Destination or Enter Target URL
              </span>
              <input
                type="text"
                list="flexettle-destinations"
                value={redirect404Modal.targetUrl}
                onChange={(e) =>
                  setRedirect404Modal({
                    ...redirect404Modal,
                    targetUrl: e.target.value,
                  })
                }
                className="px-3 py-2 rounded border border-light-outline-variant text-body-sm font-mono"
              />
              <datalist id="flexettle-destinations">
                {indexingItems.map((i) => (
                  <option key={i.path} value={i.path}>
                    {i.title}
                  </option>
                ))}
              </datalist>
            </label>
            <select
              value={redirect404Modal.statusCode}
              onChange={(e) =>
                setRedirect404Modal({
                  ...redirect404Modal,
                  statusCode: Number(e.target.value) === 302 ? 302 : 301,
                })
              }
              className="px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            >
              <option value={301}>301 Permanent Redirect</option>
              <option value={302}>302 Temporary Redirect</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRedirect404Modal(null)}
                className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void submit404Redirect()}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
              >
                Create Redirect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
