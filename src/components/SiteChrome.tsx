"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { EcosystemBar } from "@/components/EcosystemBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingContactWidget } from "@/components/FloatingContactWidget";

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <EcosystemBar />
      <Header />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
      <FloatingContactWidget />
    </>
  );
}
