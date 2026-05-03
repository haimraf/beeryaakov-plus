import type { Metadata } from "next";
import "./globals.css";

const SITE_NAME = "BY+ באר יעקב פלוס";
const SITE_DESCRIPTION =
  "המדריך המקומי של באר יעקב — עסקים, שירותים ובעלי מקצוע מאומתים. יוזמה פרטית ועצמאית.";

export const metadata: Metadata = {
  metadataBase: new URL("https://beeryaakovplus.co.il"),
  // Title pattern: subpages override `title`, here we provide a default + a
  // template so e.g. /privacy renders "מדיניות פרטיות · BY+ באר יעקב פלוס".
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Open Graph defaults — subpages can override per page. The `images`
  // entry points to a static file the admin can drop into /public later
  // (1200x630 PNG/JPG). Without it, FB falls back to no-image preview.
  openGraph: {
    type: "website",
    locale: "he_IL",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og.png",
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
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  // Hint to crawlers and clients about the canonical site language.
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
    <html lang="he" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
