"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { NavigationSettings, SiteGlobalSettings } from "@/lib/cmsTypes";
import { EcosystemBar } from "@/components/EcosystemBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingContactWidget } from "@/components/FloatingContactWidget";

export function SiteChrome({
  children,
  siteGlobal,
  navigation,
}: {
  children: ReactNode;
  siteGlobal?: SiteGlobalSettings;
  navigation?: NavigationSettings;
}) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <EcosystemBar siteGlobal={siteGlobal} navigation={navigation} />
      <Header siteGlobal={siteGlobal} navigation={navigation} />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer siteGlobal={siteGlobal} navigation={navigation} />
      <FloatingContactWidget />
    </>
  );
}
