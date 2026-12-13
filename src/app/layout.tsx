import type { Metadata } from "next";
import { Instrument_Sans, Red_Hat_Text, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/SiteChrome";
import { CurrencyProvider } from "@/components/CurrencyContext";
import { getDailyFxRates } from "@/lib/fxRates";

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

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://flexettle.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "./",
  },
  title: "Flexettle — Corporate Real Estate & Japanese / Korean Expat Advisory",
  description:
    "Looking for Corporate Real Estate Services in Gurugram? Explore premium Grade-A Corporate Workspaces, Executive Residences, and Dedicated Japanese & Korean Expat Advisory across Delhi NCR.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialFx = await getDailyFxRates();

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
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col selection:bg-light-primary-container selection:text-light-on-primary-container">
        <CurrencyProvider initialFx={initialFx}>
          <SiteChrome>{children}</SiteChrome>
        </CurrencyProvider>
      </body>
    </html>
  );
}
