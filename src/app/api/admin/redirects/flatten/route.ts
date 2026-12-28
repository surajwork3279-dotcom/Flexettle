import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import {
  listRedirects,
  recordAuditLog,
  upsertRedirect,
} from "@/lib/db/repositories";
import { analyzeRedirectGraph } from "@/lib/seo/redirect-analyzer";

export async function POST(request: Request) {
  const auth = await requirePermission("technical_seo.write");
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as { id?: string };
  const all = await listRedirects();
  const analysis = analyzeRedirectGraph(all);

  const targets = body.id
    ? all.filter((r) => r.id === body.id)
    : all;

  const flattened: { id: string; sourcePath: string; oldTarget: string; newTarget: string }[] = [];

  for (const rule of targets) {
    const info = analysis.items[rule.id];
    if (info && info.hasChain && !info.hasLoop && info.finalTarget !== rule.targetUrl) {
      await upsertRedirect({
        ...rule,
        targetUrl: info.finalTarget,
      });
      flattened.push({
        id: rule.id,
        sourcePath: rule.sourcePath,
        oldTarget: rule.targetUrl,
        newTarget: info.finalTarget,
      });
    }
  }

  if (flattened.length > 0) {
    await recordAuditLog({
      userId: auth.user.id,
      username: auth.username,
      role: auth.role,
      action: "redirect.flatten",
      entityType: "redirect",
      entityId: body.id || "all",
      details: { count: flattened.length, flattened },
    });
  }

  return NextResponse.json({
    ok: true,
    flattenedCount: flattened.length,
    flattened,
  });
}
