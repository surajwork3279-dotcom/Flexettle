import { normalizePagePath, type RedirectRule } from "@/lib/cmsTypes";

export interface RedirectAnalysisItem {
  ruleId: string;
  sourcePath: string;
  targetUrl: string;
  hasLoop: boolean;
  loopPath: string[];
  hasChain: boolean;
  chainPath: string[];
  finalTarget: string;
  conflictsWithPublished: boolean;
}

export interface RedirectGraphAnalysis {
  items: Record<string, RedirectAnalysisItem>;
  totalLoops: number;
  totalChains: number;
  totalConflicts: number;
}

function isInternalTarget(target: string): boolean {
  return target.startsWith("/");
}

function normalizedTarget(target: string): string {
  const trimmed = target.trim();
  return isInternalTarget(trimmed) ? normalizePagePath(trimmed) : trimmed;
}

export function analyzeRedirectGraph(
  rules: RedirectRule[],
  publishedPaths: Set<string> = new Set()
): RedirectGraphAnalysis {
  const activeBySource = new Map<string, RedirectRule>();
  for (const rule of rules) {
    if (rule.isActive) {
      activeBySource.set(normalizePagePath(rule.sourcePath), rule);
    }
  }

  const items: Record<string, RedirectAnalysisItem> = {};
  let totalLoops = 0;
  let totalChains = 0;
  let totalConflicts = 0;

  for (const rule of rules) {
    const src = normalizePagePath(rule.sourcePath);
    const firstTarget = normalizedTarget(rule.targetUrl);
    const visited = new Set<string>([src]);
    const pathTrace: string[] = [src];
    let current = firstTarget;
    let hasLoop = false;
    let hops = 0;

    while (hops < 25) {
      pathTrace.push(current);
      if (visited.has(current)) {
        hasLoop = true;
        break;
      }
      visited.add(current);
      if (!isInternalTarget(current)) break;
      const nextRule = activeBySource.get(current);
      if (!nextRule) break;
      current = normalizedTarget(nextRule.targetUrl);
      hops++;
    }

    const hasChain = !hasLoop && pathTrace.length > 2;
    const conflictsWithPublished = rule.isActive && publishedPaths.has(src);

    if (hasLoop) totalLoops++;
    if (hasChain) totalChains++;
    if (conflictsWithPublished) totalConflicts++;

    items[rule.id] = {
      ruleId: rule.id,
      sourcePath: src,
      targetUrl: firstTarget,
      hasLoop,
      loopPath: hasLoop ? pathTrace : [],
      hasChain,
      chainPath: hasChain ? pathTrace : [],
      finalTarget: pathTrace[pathTrace.length - 1],
      conflictsWithPublished,
    };
  }

  return { items, totalLoops, totalChains, totalConflicts };
}

export function validateCandidateRedirect(
  candidate: {
    id?: string;
    sourcePath: string;
    targetUrl: string;
    isActive?: boolean;
  },
  existingRules: RedirectRule[]
): {
  ok: boolean;
  error?: string;
  cycle?: string[];
  chainWarning?: string[];
} {
  const src = normalizePagePath(candidate.sourcePath);
  const rawTarget = candidate.targetUrl.trim();
  if (!src || src === "/") {
    return {
      ok: false,
      error: "Source path cannot be empty or root '/'.",
    };
  }
  if (!rawTarget) {
    return {
      ok: false,
      error: "Target URL cannot be empty.",
    };
  }
  if (!rawTarget.startsWith("/") && !/^https?:\/\//i.test(rawTarget)) {
    return {
      ok: false,
      error: "Target URL must start with '/' or 'https://'.",
    };
  }

  const target = normalizedTarget(rawTarget);
  if (src === target) {
    return {
      ok: false,
      error: `Redirect self-loop detected: ${src} → ${target}.`,
      cycle: [src, target],
    };
  }

  const duplicate = existingRules.find(
    (r) => r.id !== candidate.id && normalizePagePath(r.sourcePath) === src
  );
  if (duplicate) {
    return {
      ok: false,
      error: `A redirect for "${src}" already exists (pointing to ${duplicate.targetUrl}).`,
    };
  }

  const simulated: RedirectRule = {
    id: candidate.id || "__candidate__",
    sourcePath: src,
    targetUrl: target,
    statusCode: 301,
    isActive: candidate.isActive ?? true,
    hits: 0,
    notes: "",
    createdBy: null,
    createdAt: "",
    updatedAt: "",
  };

  const merged = [
    ...existingRules.filter((r) => r.id !== candidate.id),
    simulated,
  ];
  const analysis = analyzeRedirectGraph(merged);
  const item = analysis.items[simulated.id];

  if (item?.hasLoop) {
    return {
      ok: false,
      error: `Redirect loop detected: ${item.loopPath.join(" → ")}.`,
      cycle: item.loopPath,
    };
  }

  // Also ensure adding this rule doesn't create a loop for any existing rule pointing into src
  const anyLoop = Object.values(analysis.items).find((x) => x.hasLoop);
  if (anyLoop) {
    return {
      ok: false,
      error: `Redirect loop detected: ${anyLoop.loopPath.join(" → ")}.`,
      cycle: anyLoop.loopPath,
    };
  }

  return {
    ok: true,
    chainWarning: item?.hasChain ? item.chainPath : undefined,
  };
}
