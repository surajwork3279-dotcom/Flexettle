import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";
import { getStorageBackendInfo } from "@/lib/cmsStore";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    username: session?.username ?? null,
    storage: getStorageBackendInfo(),
  });
}
