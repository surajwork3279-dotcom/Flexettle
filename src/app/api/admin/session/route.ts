import { NextResponse } from "next/server";
import { getAdminSession, getCapabilitiesForRole } from "@/lib/adminAuth";
import { getStorageBackendInfo } from "@/lib/cmsStore";
import { getSetting } from "@/lib/db/repositories";

export async function GET() {
  const [session, siteGlobal] = await Promise.all([
    getAdminSession(),
    getSetting("site_global"),
  ]);
  return NextResponse.json({
    authenticated: Boolean(session),
    username: session?.username ?? null,
    user: session?.user ?? null,
    capabilities: session ? getCapabilitiesForRole(session.role) : [],
    storage: getStorageBackendInfo(),
    discourageSearchEngines: Boolean(siteGlobal.discourageSearchEngines),
  });
}
