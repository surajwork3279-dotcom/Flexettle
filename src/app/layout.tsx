import type { Metadata } from "next";
import { Instrument_Sans, Red_Hat_Text, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsAppButton } from "@/components/FloatingWhatsAppButton";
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
  weight: ["500"],
  variable: "--font-source-code-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Flexettle — Corporate Real Estate & Japanese / Korean Expat Advisory",
  description:
    "Looking for Corporate Real Estate Services in Gurgaon? Explore premium Grade-A Corporate Workspaces, Executive Residences, and Dedicated Japanese & Korean Expat Advisory across Delhi NCR.",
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
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen flex flex-col">
        <CurrencyProvider initialFx={initialFx}>
          <Header />
          {children}
          <Footer />
          <FloatingWhatsAppButton />
        </CurrencyProvider>
      </body>
    </html>
  );
}
