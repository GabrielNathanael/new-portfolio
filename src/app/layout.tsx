import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { display, body, mono } from "./fonts";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ThemeUtility } from "@/components/layout/ThemeUtility";
import { PageTransition } from "@/components/layout/PageTransition";
import { ProgressBar } from "@/components/ui/ProgressBar";
import "./globals.css";

const BASE_URL = "https://www.gabrielnathanael.com";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F5F0E6",
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Gabriel Nathanael Purba - Software Engineer",
    template: "%s - Gabriel Nathanael Purba",
  },
  description:
    "Software engineer building thoughtful digital products — from clear interfaces to reliable systems, including AI-powered experiences.",
  keywords: [
    "Software Engineer",
    "Next.js",
    "React",
    "TypeScript",
    "Node.js",
    "PostgreSQL",
    "Gabriel Nathanael Purba",
    "AI Integration",
    "Digital Products",
  ],
  authors: [{ name: "Gabriel Nathanael Purba", url: BASE_URL }],
  creator: "Gabriel Nathanael Purba",
  publisher: "Gabriel Nathanael Purba",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    siteName: "Gabriel Nathanael Purba",
    title: "Gabriel Nathanael Purba - Software Engineer",
    description:
      "Software engineer building thoughtful digital products, from clear interfaces to reliable systems.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Gabriel Nathanael Purba - Software Engineer",
    description:
      "Software engineer building thoughtful digital products, from clear interfaces to reliable systems.",
  },
  alternates: { canonical: BASE_URL },
  manifest: "/site.webmanifest",
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Gabriel Nathanael Purba",
  url: BASE_URL,
  jobTitle: "Software Engineer",

  sameAs: [
    "https://github.com/GabrielNathanael",
    "https://www.linkedin.com/in/gabriel-nathanael-purba",
  ],
  knowsAbout: [
    "Software Engineering",
    "Next.js",
    "React",
    "TypeScript",
    "Node.js",
    "PostgreSQL",
    "AI Integration",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Critical background paint: apply the exact palette background before
            any stylesheet/JS loads so there is no white or off-color flash. */}
        <style>{`html,body{background:#F5F0E6!important;color-scheme:light}html.dark,html.dark body{background:#181817!important;color-scheme:dark}`}</style>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body>
        <ThemeProvider>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <main id="main" tabIndex={-1} className="page-shell">
            <PageTransition>{children}</PageTransition>
          </main>
          <ProgressBar />
          <ThemeUtility />
          {/* Vercel's SDK assets only exist on the Vercel platform; gating them
              keeps local builds free of 404 console errors. */}
          {process.env.VERCEL ? (
            <>
              <Analytics />
              <SpeedInsights />
            </>
          ) : null}
        </ThemeProvider>
      </body>
    </html>
  );
}
