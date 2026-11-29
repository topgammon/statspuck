import type { Metadata } from "next";
import { Barlow, Oswald } from "next/font/google";
import { BetaBar } from "@/components/beta-bar";
import { FeedbackWidget } from "@/components/feedback-widget";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { UMAMI_SCRIPT_URL, UMAMI_WEBSITE_ID } from "@/lib/analytics";
import { BETA_HIDE_SCRIPT } from "@/lib/beta";
import { X_HANDLE } from "@/lib/support-links";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const barlow = Barlow({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow",
});

const oswald = Oswald({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
  variable: "--font-oswald",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "StatsPuck · Every hockey decision, settled by the math", template: "%s · StatsPuck" },
  description: "Objective, math-backed NHL grades for drafts, trades, contracts, matchups and refs. No hot takes, no team bias. Free, zero ads.",
  // Share preview card for statspuck.com (image made by pipelines/site/og_card.py).
  // og:title / og:description come from each page's own title and description, so they are not set here.
  openGraph: {
    siteName: "StatsPuck",
    type: "website",
    locale: "en_CA",
    images: [{ url: "/og/statspuck.png", width: 1200, height: 630, alt: "StatsPuck: Every hockey decision, settled by the math." }],
  },
  twitter: {
    card: "summary_large_image",
    site: X_HANDLE,
    creator: X_HANDLE,
    images: [{ url: "/og/statspuck.png", alt: "StatsPuck: Every hockey decision, settled by the math." }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${barlow.variable} ${oswald.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BETA_HIDE_SCRIPT }} />
        {UMAMI_WEBSITE_ID ? <script defer src={UMAMI_SCRIPT_URL} data-website-id={UMAMI_WEBSITE_ID} /> : null}
      </head>
      <body className="min-h-svh antialiased">
        <BetaBar />
        <SiteHeader />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <SiteFooter />
        <FeedbackWidget />
      </body>
    </html>
  );
}
