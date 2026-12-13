import type { Metadata } from "next";
import { getAdminSession } from "@/lib/adminAuth";
import { getStorageBackendInfo } from "@/lib/cmsStore";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard | Flexettle CMS",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  const storageInfo = getStorageBackendInfo();

  return (
    <AdminDashboard
      initialAuthenticated={Boolean(session)}
      initialUsername={session?.username ?? null}
      storageInfo={storageInfo}
    />
  );
}
