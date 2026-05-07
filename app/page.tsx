import type { Metadata } from "next";

import HomeExperience from "@/components/home/home-experience";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import { fetchPublishedBusinesses } from "@/lib/businesses";
import { SITE_URL } from "@/lib/share-links";

// Always render fresh on each request so newly published businesses appear
// without waiting for an ISR window. The actual list is small (≤200) and
// each fetch goes through the public RLS-restricted view, so cost is low.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: {
    absolute: "BY+ באר יעקב פלוס | המדריך המקומי",
  },
  description:
    "BY+ הוא מדריך מקומי פרטי ועצמאי לבאר יעקב. נבחרת העסקים נבנית בהדרגה ומציגה עסקים, שירותים ובעלי מקצוע לאחר סינון ידני ואישור.",
  openGraph: {
    title: "BY+ באר יעקב פלוס | המדריך המקומי",
    description:
      "מיזם מקומי פרטי ועצמאי לבניית נבחרת עסקים ושירותים בבאר יעקב, עם סינון ידני ובדיקה לפני פרסום.",
    url: "/",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "BY+ באר יעקב פלוס",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BY+ באר יעקב פלוס | המדריך המקומי",
    description:
      "מדריך מקומי פרטי ועצמאי לבאר יעקב, בשלב השקה רכה ובניית נבחרת עסקים מאושרת.",
    images: ["/og.jpg"],
  },
};

export default async function HomePage() {
  const publishedBusinesses = await fetchPublishedBusinesses();
  const homepageJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "באר יעקב פלוס",
      alternateName: "BY+",
      url: SITE_URL,
      description:
        "מדריך מקומי פרטי ועצמאי לבאר יעקב, עם עסקים ושירותים שנבדקים לפני פרסום.",
      inLanguage: "he-IL",
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "באר יעקב פלוס",
      alternateName: "BY+",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      description:
        "מיזם טכנולוגי מקומי ועצמאי שמרכז עסקים, שירותים ובעלי מקצוע בבאר יעקב לאחר בדיקה ואישור.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageJsonLd) }}
      />
      <HomeExperience publishedBusinesses={publishedBusinesses} />
      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
