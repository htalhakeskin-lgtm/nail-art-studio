import "./globals.css";

import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import localFont from "next/font/local";

import { DemoBanner } from "@/components/layout/demo-banner";
import { getSiteSettings } from "@/features/site";
import { publicEnv } from "@/lib/public-env";

/**
 * Bricolage Grotesque (OFL, fonts/bricolage-OFL.txt), frozen at its large optical size and cut
 * to Latin + Turkish (K-45): one 35 KB file instead of 108 KB for the full variable font.
 */
const bricolage = localFont({
  src: "./fonts/bricolage-tr.woff2",
  weight: "500 800",
  variable: "--font-bricolage",
  display: "swap",
});

// latin-ext is mandatory for ğ, ş, ı, İ (06-arayuz §4).

const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { seo, company } = await getSiteSettings();
  return {
    metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
    title: { template: seo.titleTemplate, default: seo.defaultTitle },
    description: seo.defaultDescription,
    applicationName: company.name,
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#f5f6f7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${bricolage.variable} ${manrope.variable} antialiased`}
      suppressHydrationWarning // data-motion is written before the first paint (motion-script.tsx)
    >
      <body className="flex min-h-dvh flex-col">
        <DemoBanner />
        {children}
      </body>
    </html>
  );
}
