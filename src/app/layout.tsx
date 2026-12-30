import type { Metadata } from "next";
import { headers } from "next/headers";
import {
  Instrument_Sans,
  Red_Hat_Text,
  Source_Code_Pro,
} from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/SiteChrome";
import { CurrencyProvider } from "@/components/CurrencyContext";
import {
  BodyHtmlSnippet,
  HeadHtmlSnippet,
} from "@/components/seo/HtmlSnippetRenderer";
import {
  TrackingBodyEnd,
  TrackingBodyStart,
  TrackingHeadScripts,
} from "@/components/seo/TrackingScripts";
import { getDailyFxRates } from "@/lib/fxRates";
import {
  getAllSettings,
  getPageBySlug,
  listBlogs,
} from "@/lib/db/repositories";
import { buildPageMetadata } from "@/lib/seo/metadata";

const redHatText = Red_Hat_Text({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-red-hat-text",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-source-code-pro",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getAllSettings();
  return buildPageMetadata(
    {
      slugPath: "/",
      fallbackTitle:
        "Corporate Real Estate & Commercial Leasing Advisory Gurgaon",
      fallbackDescription: settings.site_global.defaultMetaDescription,
      fallbackImage: settings.site_global.defaultOgImage,
    },
    settings.site_global,
    settings.tracking
  );
}

async function resolveRouteCustomCode(pathname: string): Promise<{
  customHead: string;
  customFooter: string;
}> {
  if (!pathname || pathname.startsWith("/admin")) {
    return { customHead: "", customFooter: "" };
  }
  try {
    if (pathname.startsWith("/blogs/") && pathname.length > 7) {
      const slug = pathname.slice("/blogs/".length).replace(/\/+$/, "");
      const blogs = await listBlogs({ includeDrafts: true });
      const post = blogs.find((b) => b.slug === slug);
      if (post?.seo) {
        return {
          customHead: post.seo.customHead || "",
          customFooter: post.seo.customFooter || "",
        };
      }
    }
    const page = await getPageBySlug(pathname);
    if (page) {
      return {
        customHead: page.customHead || page.seo?.customHead || "",
        customFooter: page.customFooter || page.seo?.customFooter || "",
      };
    }
  } catch {
    // non-fatal
  }
  return { customHead: "", customFooter: "" };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [initialFx, settings, headerStore] = await Promise.all([
    getDailyFxRates(),
    getAllSettings(),
    headers(),
  ]);

  const pathname = headerStore.get("x-flexettle-pathname") || "";
  const isAdminRoute = pathname.startsWith("/admin");
  const routeCode = isAdminRoute
    ? { customHead: "", customFooter: "" }
    : await resolveRouteCustomCode(pathname);

  const publicSiteGlobal = {
    ...settings.site_global,
    phoneDisplay: "",
    phoneHref: "",
    email: "",
    socials: {
      linkedin: settings.site_global.socials?.linkedin || "",
      facebook: settings.site_global.socials?.facebook || "",
      instagram: settings.site_global.socials?.instagram || "",
    },
  };

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${redHatText.variable} ${instrumentSans.variable} ${sourceCodePro.variable}`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        {!isAdminRoute && (
          <>
            <TrackingHeadScripts tracking={settings.tracking} />
            <HeadHtmlSnippet html={settings.site_global.globalCustomHead} />
            <HeadHtmlSnippet html={routeCode.customHead} />
          </>
        )}
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col selection:bg-light-primary-container selection:text-light-on-primary-container">
        {!isAdminRoute && <TrackingBodyStart tracking={settings.tracking} />}
        <CurrencyProvider initialFx={initialFx}>
          <SiteChrome
            siteGlobal={publicSiteGlobal}
            navigation={settings.navigation}
          >
            {children}
          </SiteChrome>
        </CurrencyProvider>
        {!isAdminRoute && (
          <>
            <TrackingBodyEnd tracking={settings.tracking} />
            <BodyHtmlSnippet html={settings.site_global.globalCustomFooter} />
            <BodyHtmlSnippet html={routeCode.customFooter} />
          </>
        )}
      </body>
    </html>
  );
}
