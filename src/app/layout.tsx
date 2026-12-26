import type { Metadata, Viewport } from "next";
import { Special_Gothic, Special_Gothic_Expanded_One } from "next/font/google";
import { Island } from "@/components/Island";
import { MotionProvider } from "@/components/MotionProvider";
import { TabBar } from "@/components/TabBar";
import { profile } from "@/data/portfolio";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const gothic = Special_Gothic({ subsets: ["latin"], variable: "--font-gothic", display: "swap" });
const expanded = Special_Gothic_Expanded_One({ subsets: ["latin"], weight: "400", variable: "--font-expanded", display: "swap" });

const title = `${profile.name}, iOS Developer`;
const description =
  "Jatin Saini builds native iPhone apps in Swift, SwiftUI and UIKit, from the first screen to App Review. Try the apps in your browser. Open to iOS roles.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s | ${profile.name}` },
  description,
  alternates: { canonical: "./" },
  openGraph: { title, description, type: "website", siteName: profile.name, url: "./" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#2f55ff", viewportFit: "cover" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  email: `mailto:${profile.email}`,
  url: siteUrl,
  sameAs: [profile.linkedin, ...(profile.github ? [profile.github] : [])],
  worksFor: { "@type": "Organization", name: "Zapplogics Solution LLP" },
  knowsAbout: ["Swift", "SwiftUI", "UIKit", "MVVM", "Swift Concurrency", "Combine", "SwiftData", "Core Data", "Firebase", "MapKit", "StoreKit 2", "TestFlight", "App Store Connect", "Agentic AI"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${gothic.variable} ${expanded.variable}`} data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="sr-only z-100 rounded-full bg-ink px-6 py-4 font-semibold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
        <MotionProvider>
          <Island />
          <main id="main">{children}</main>
          <TabBar />
        </MotionProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}
