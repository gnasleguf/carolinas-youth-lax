import type { Metadata, Viewport } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SecondClickModal from "@/components/SecondClickModal";
import JsonLd from "@/components/JsonLd";
import { getSiteUrl } from "@/lib/data";
import { siteOrganizationJsonLd } from "@/lib/schema";

const site = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: "Carolinas Lax | SC & NC Youth Lacrosse Tryouts, Deadlines & Clubs",
    template: "%s | Carolinas Lax",
  },
  description:
    "Find 2027 youth lacrosse tryouts, registration deadlines, rec leagues, and clubs across South Carolina and North Carolina — 66 verified programs, Instagram watchlist, and closing-soon alerts.",
  applicationName: "Carolinas Lax",
  keywords: ["youth lacrosse", "South Carolina lacrosse", "North Carolina lacrosse", "lacrosse tryouts 2027", "Charleston lacrosse", "Charlotte lacrosse", "Raleigh lacrosse"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Carolinas Lax",
    title: "Carolinas Lax | SC & NC Youth Lacrosse Tryouts, Deadlines & Clubs",
    description: "2027 youth lacrosse tryouts, registration deadlines, and clubs across South Carolina and North Carolina.",
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Carolinas Lax | SC & NC Youth Lacrosse Tryouts & Deadlines",
    description: "2027 youth lacrosse tryouts, registration deadlines, and clubs across South Carolina and North Carolina.",
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0d3b2e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <JsonLd data={siteOrganizationJsonLd(site)} />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <SecondClickModal />
      </body>
    </html>
  );
}
