import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Noto_Sans_Bengali } from "next/font/google";
import { AchievementToaster } from "@/components/achievements/achievement-toaster";
import { ActivityViewTracker } from "@/components/analytics/activity-view-tracker";
import { ConsoleSignature } from "@/components/navigation/console-signature";
import { CloudflareAnalytics } from "@/components/analytics/cloudflare-analytics";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { SiteFooter } from "@/components/navigation/site-footer";
import { SiteHeader } from "@/components/navigation/site-header";
import { ActivitiesProvider } from "@/components/providers/activities-provider";
import { LangProvider } from "@/components/providers/lang-provider";
import { RecentPlaysRecorder } from "@/components/providers/recent-plays-recorder";
import { listActivities } from "@/lib/activities";
import { LANGS } from "@/lib/i18n/core";
import { getI18n } from "@/lib/i18n/server";
import { siteConfig } from "@/lib/site";
import "../globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage",
});

// Bangla glyphs fall through to this font via the font-family stack.
const bangla = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--font-bangla",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  // Search Console / Bing Webmaster ownership (set in the deploy env; empty = no tag).
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    url: "/",
    title: siteConfig.name,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fff3d6",
};

// Every route is pre-built in both languages; anything else under the root segment is a 404.
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}
export const dynamicParams = false;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { lang, d } = await getI18n();
  // For "Play another" / "You might also like" on result screens (~4 KB).
  const activityLinks = listActivities(lang);
  return (
    <html lang={lang} className={`${bricolage.variable} ${bangla.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-pill bg-ink px-4 py-2 font-bold text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {d.skip}
        </a>
        <LangProvider lang={lang}>
          <SiteHeader />
          <div id="main" className="flex-1">
            <ActivitiesProvider activities={activityLinks}>
              <ActivityViewTracker />
              {children}
            </ActivitiesProvider>
          </div>
          <SiteFooter />
          <AchievementToaster />
          <RecentPlaysRecorder />
          <ConsoleSignature />
        </LangProvider>
        <GoogleAnalytics />
        <CloudflareAnalytics />
      </body>
    </html>
  );
}
