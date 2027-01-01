import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import {
  normalizeSiteUrl,
  resolveAbsoluteUrl,
} from "@/lib/site-settings-defaults";
import { getCachedSiteSettings } from "@/services/settings.service";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedSiteSettings();
  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const ogImageAbsolute = resolveAbsoluteUrl(baseUrl, settings.ogImageUrl);
  const verification: Metadata["verification"] = {};

  if (settings.googleSiteVerification) {
    verification.google = settings.googleSiteVerification;
  }
  if (settings.bingSiteVerification) {
    verification.other = {
      "msvalidate.01": settings.bingSiteVerification,
    };
  }

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.titleDefault,
      template: settings.titleTemplate,
    },
    description: settings.description,
    applicationName: settings.applicationName,
    keywords: settings.keywords,
    authors: [{ name: settings.authorName, url: baseUrl }],
    creator: settings.creator,
    publisher: settings.publisher,
    category: settings.category,
    alternates: {
      canonical: "/",
    },
    icons: {
      icon: [
        { url: settings.faviconSvgUrl, type: "image/svg+xml" },
        { url: settings.faviconIcoUrl },
      ],
      shortcut: settings.faviconSvgUrl,
      apple: settings.appleIconUrl,
    },
    openGraph: {
      type: "website",
      url: baseUrl,
      siteName: settings.siteName,
      title: settings.titleDefault,
      description: settings.description,
      locale: settings.locale,
      images: [
        {
          url: ogImageAbsolute,
          width: 1200,
          height: 630,
          alt: settings.ogImageAlt || settings.siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.titleDefault,
      description: settings.description,
      images: [ogImageAbsolute],
      creator: settings.twitterHandle || undefined,
    },
    robots: {
      index: settings.robotsIndex,
      follow: settings.robotsFollow,
      googleBot: {
        index: settings.robotsIndex,
        follow: settings.robotsFollow,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    verification: Object.keys(verification).length > 0 ? verification : undefined,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const settings = await getCachedSiteSettings();

  return {
    width: "device-width",
    initialScale: 1,
    colorScheme: "light dark",
    themeColor: [
      {
        media: "(prefers-color-scheme: light)",
        color: settings.themeColorLight,
      },
      {
        media: "(prefers-color-scheme: dark)",
        color: settings.themeColorDark,
      },
    ],
  };
}

// Runs before first paint so the saved / system theme is applied with no flash.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d)}catch(e){}})();`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getCachedSiteSettings();
  const baseUrl = normalizeSiteUrl(settings.siteUrl);
  const siteRootUrl = `${baseUrl}/`;

  // Top-level WebSite node is required by Google Search to display your custom
  // Site Name instead of falling back to "Vercel" on *.vercel.app subdomains.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: siteRootUrl,
        name: settings.siteName,
        alternateName: settings.siteAlternateNames,
        description: settings.description,
        inLanguage: settings.language,
        publisher: { "@id": `${baseUrl}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${baseUrl}/#person`,
        name: settings.person.name,
        givenName: settings.person.givenName || undefined,
        familyName: settings.person.familyName || undefined,
        additionalName: settings.person.additionalName || undefined,
        alternateName: settings.person.alternateNames,
        url: siteRootUrl,
        email: settings.person.email
          ? `mailto:${settings.person.email}`
          : undefined,
        jobTitle: settings.person.jobTitle || undefined,
        worksFor: settings.person.company
          ? {
              "@type": "Organization",
              name: settings.person.company,
            }
          : undefined,
        alumniOf: settings.person.alumniName
          ? [
              {
                "@type": "CollegeOrUniversity",
                name: settings.person.alumniName,
                address: {
                  "@type": "PostalAddress",
                  addressCountry: settings.person.countryCode || "BD",
                },
              },
            ]
          : undefined,
        description: settings.description,
        nationality: settings.person.nationality
          ? { "@type": "Country", name: settings.person.nationality }
          : undefined,
        address: {
          "@type": "PostalAddress",
          addressLocality: settings.person.locality || undefined,
          addressCountry: settings.person.countryCode || "BD",
        },
        knowsAbout: settings.person.knowsAbout,
        sameAs: settings.person.sameAs,
      },
      {
        "@type": "ProfilePage",
        "@id": `${baseUrl}/#profilepage`,
        url: siteRootUrl,
        name: settings.titleDefault,
        description: settings.description,
        inLanguage: settings.language,
        mainEntity: { "@id": `${baseUrl}/#person` },
        isPartOf: { "@id": `${baseUrl}/#website` },
      },
    ],
  };

  return (
    <html
      lang={settings.language || "en"}
      suppressHydrationWarning
      className={`${jakarta.variable} ${jetbrains.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="flex min-h-full flex-col selection:bg-sky-500/30">
        <a
          href="#main"
          className="bg-background text-foreground sr-only z-100 rounded-full border px-5 py-2 text-sm font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
