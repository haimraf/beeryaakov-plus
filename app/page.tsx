import type { Metadata } from "next";

import HomeExperience from "@/components/home/home-experience";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import { fetchPublishedBusinesses } from "@/lib/businesses";
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  safeJsonLd,
} from "@/lib/seo/json-ld";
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
    "BY+ הוא פורטל מקומי פרטי ועצמאי לבאר יעקב. המאגר נבנה בהדרגה ומציג עסקים, נותני שירותים ובעלי מקצוע לאחר סינון ידני ואישור, לצד כלים שימושיים לתושבים ולעסקים.",
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    title: "BY+ באר יעקב פלוס | המדריך המקומי",
    description:
      "פורטל מקומי פרטי ועצמאי לבאר יעקב: עסקים, נותני שירותים ובעלי מקצוע שעברו בדיקה ידנית, וכלים קצרים לתושבים ולעסקים.",
    url: `${SITE_URL}/`,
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
      "פורטל מקומי פרטי ועצמאי לבאר יעקב, עם עסקים ונותני שירותים שאושרו ידנית וכלים שימושיים לתושבים ולעסקים.",
    images: ["/og.jpg"],
  },
};

export default async function HomePage() {
  const publishedBusinesses = await fetchPublishedBusinesses();
  const homepageJsonLd = [buildOrganizationJsonLd(), buildWebSiteJsonLd()];

  return (
    <div className="min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(homepageJsonLd) }}
      />
      <HomeExperience publishedBusinesses={publishedBusinesses} />
      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
