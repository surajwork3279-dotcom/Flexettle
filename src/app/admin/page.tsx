import type { Metadata } from "next";
import { getAdminSession, getCapabilitiesForRole } from "@/lib/adminAuth";
import { getStorageBackendInfo } from "@/lib/cmsStore";
import { getSetting } from "@/lib/db/repositories";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Control Center | Flexettle CMS & SEO",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const [session, siteGlobal] = await Promise.all([
    getAdminSession(),
    getSetting("site_global"),
  ]);
  const storageInfo = getStorageBackendInfo();

  return (
    <AdminDashboard
      initialAuthenticated={Boolean(session)}
      initialUser={session?.user ?? null}
      initialCapabilities={
        session ? getCapabilitiesForRole(session.role) : []
      }
      storageInfo={storageInfo}
      initialSiteGlobal={siteGlobal}
    />
  );
}
