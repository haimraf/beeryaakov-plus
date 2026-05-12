import type { Metadata } from "next";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import Analytics from "@/components/shared/analytics";
import ConsoleBranding from "@/components/shared/console-branding";

import "./globals.css";

const SITE_NAME = "BY+ באר יעקב פלוס";
const SITE_DESCRIPTION =
  "המדריך המקומי של באר יעקב למציאת עסקים, שירותים ובעלי מקצוע. מיזם פרטי ועצמאי, בשלב השקה רכה ובניית נבחרת עסקים מאושרת.";

export const metadata: Metadata = {
  metadataBase: new URL("https://beeryaakovplus.co.il"),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    locale: "he_IL",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ["/og.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="he"
      dir="rtl"
      className="dark"
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >

      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{localStorage.setItem('byplus-theme','dark');document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark'}catch(e){}",
          }}
        />
        <ConsoleBranding />
        <Analytics />
        <VercelAnalytics />
        <SpeedInsights />
        {children}
      </body>
    </html>
  );
}
