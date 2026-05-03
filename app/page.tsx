import type { Metadata } from "next";

import HomeExperience from "@/components/home/home-experience";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import { fetchPublishedBusinesses } from "@/lib/businesses";

// Always render fresh on each request so newly published businesses appear
// without waiting for an ISR window. The actual list is small (≤200) and
// each fetch goes through the public RLS-restricted view, so cost is low.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  // Special: do not apply the "%s · BY+ ..." template here, the homepage
  // already encodes the brand in its title.
  title: {
    absolute: "BY+ באר יעקב פלוס · המדריך המקומי",
  },
  description:
    "מצאו עסק, שירות או בעל מקצוע בבאר יעקב תוך 10 שניות. מאגר מקומי שעולה בהדרגה אחרי בדיקה ואישור.",
  openGraph: {
    title: "BY+ באר יעקב פלוס · המדריך המקומי",
    description:
      "מצאו עסק, שירות או בעל מקצוע בבאר יעקב תוך 10 שניות. מאגר מקומי שעולה בהדרגה אחרי בדיקה ואישור.",
  },
  twitter: {
    title: "BY+ באר יעקב פלוס · המדריך המקומי",
    description:
      "מצאו עסק, שירות או בעל מקצוע בבאר יעקב תוך 10 שניות.",
  },
};

export default async function HomePage() {
  const publishedBusinesses = await fetchPublishedBusinesses();

  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />
      <HomeExperience publishedBusinesses={publishedBusinesses} />
      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
