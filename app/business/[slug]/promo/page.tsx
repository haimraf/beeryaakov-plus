import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import BusinessPromoKit from "@/components/shared/business-promo-kit";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import {
  fetchPublishedBusinessBySlug,
  getBusinessTrustBadge,
} from "@/lib/businesses";
import {
  buildBusinessUrl,
  SITE_URL,
} from "@/lib/share-links";
import { getPublicServiceAreaBadgeText } from "@/lib/service-area";

type BusinessPromoPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({
  params,
}: BusinessPromoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const business = await fetchPublishedBusinessBySlug(decodeURIComponent(slug));

  if (!business) {
    return {
      title: "ערכת פרסום | BY+",
      robots: { index: false, follow: true },
    };
  }

  const title = `ערכת פרסום ל־${business.name} | BY+`;
  const description = `טקסטים, קישורים ונכסי שיתוף מוכנים לפרסום הכרטיס של ${business.name} ב־BY+ באר יעקב פלוס.`;
  const canonical = `${SITE_URL}/business/${encodeURIComponent(business.slug)}/promo`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: false, follow: true },
  };
}

export default async function BusinessPromoPage({
  params,
}: BusinessPromoPageProps) {
  const { slug } = await params;
  const business = await fetchPublishedBusinessBySlug(decodeURIComponent(slug));

  if (!business) {
    notFound();
  }

  const trustBadge = getBusinessTrustBadge(business);
  const serviceAreaLabel = getPublicServiceAreaBadgeText(business);
  const businessUrl = buildBusinessUrl(business.slug);

  return (
    <div className="min-h-screen bg-[#070A14] text-right text-[#F7F8FF]">
      <SiteHeader />
      <main
        id="main-content"
        className="relative mx-auto w-full max-w-4xl overflow-hidden px-4 py-8 sm:px-8 lg:py-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_22%_18%,rgba(139,92,246,0.18),transparent_18rem),radial-gradient(circle_at_84%_4%,rgba(45,212,191,0.12),transparent_20rem)]"
        />

        <nav
          aria-label="פירורי לחם"
          className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9EA8D3]"
        >
          <Link
            href="/"
            className="rounded-full border border-[rgba(126,139,230,0.22)] bg-white/[0.04] px-3 py-1.5 transition hover:border-[rgba(45,212,191,0.45)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            BY+
          </Link>
          <span aria-hidden="true" className="text-[#626B96]">/</span>
          <Link
            href={`/business/${business.slug}`}
            className="rounded-full border border-[rgba(126,139,230,0.22)] bg-white/[0.04] px-3 py-1.5 transition hover:border-[rgba(45,212,191,0.45)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            {business.name}
          </Link>
          <span aria-hidden="true" className="text-[#626B96]">/</span>
          <span className="rounded-full border border-[rgba(126,139,230,0.18)] bg-white/[0.035] px-3 py-1.5">
            ערכת פרסום
          </span>
        </nav>

        <article className="overflow-hidden rounded-[1.5rem] border border-[rgba(126,139,230,0.22)] bg-[linear-gradient(145deg,rgba(20,24,43,0.94),rgba(9,12,25,0.98)_62%,rgba(15,18,36,0.96))] p-4 shadow-[0_28px_90px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:rounded-[2rem] sm:p-8">
          <header className="space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5EEAD4] sm:text-xs">
              BY+ Promo Kit
            </p>
            <h1 className="text-2xl font-black leading-[1.15] text-white sm:text-4xl lg:text-5xl">
              ערכת פרסום ל־{business.name}
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-[#C8D0F2] sm:text-lg sm:leading-8">
              הכרטיס שלכם ב־BY+ הוא לא רק לינק, הוא כלי שיווקי מוכן לשיתוף עם
              לקוחות, סטטוסים וקבוצות מקומיות, עם טקסטים ותמונות שאפשר לפתוח ולשמור.
            </p>
            <p className="rounded-2xl border border-[rgba(45,212,191,0.28)] bg-[rgba(45,212,191,0.08)] px-3.5 py-2.5 text-xs leading-6 text-[#A5F0E1] sm:px-4 sm:py-3 sm:text-sm sm:leading-7">
              המידע מבוסס על הכרטיס הציבורי שנבדק ידנית ב־BY+.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href={`/business/${business.slug}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(126,139,230,0.24)] bg-white/[0.04] px-3.5 py-2 text-sm font-bold text-[#DDE3FF] transition hover:border-[rgba(175,192,255,0.55)] hover:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#080C18]"
              >
                לצפייה בכרטיס הציבורי
              </Link>
            </div>
            {/* Compact, mobile-safe label. Full URL stays the source of
                truth for share/copy actions inside BusinessPromoKit. */}
            <div className="flex items-center gap-2 overflow-hidden rounded-xl border border-[rgba(126,139,230,0.18)] bg-[#080C18]/72 px-3 py-2">
              <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.14em] text-[#9EA8D3]">
                קישור הכרטיס
              </span>
              <span
                dir="ltr"
                title={businessUrl}
                className="min-w-0 flex-1 truncate text-left font-mono text-xs text-[#C8D0F2]"
              >
                {`beeryaakovplus.co.il/business/${business.slug}`}
              </span>
            </div>
          </header>

          <section className="mt-7">
            <BusinessPromoKit
              businessName={business.name}
              slug={business.slug}
              category={business.category}
              businessId={business.id}
              serviceAreaLabel={serviceAreaLabel}
              badge={trustBadge.label}
            />
          </section>

          <footer className="mt-7 rounded-2xl border border-[rgba(126,139,230,0.18)] bg-[#0B1020]/64 p-4 text-sm leading-7 text-[#9EA8D3] sm:p-5">
            <p>
              רוצים לעדכן פרטים בכרטיס שלכם או להוסיף שעות פעילות? אפשר לשלוח
              עדכון לבדיקה ידנית{" "}
              <Link
                href={`/join?intent=business-update&business=${encodeURIComponent(business.slug)}`}
                className="font-bold text-[#5EEAD4] underline-offset-2 hover:underline"
              >
                דרך עמוד ההצטרפות
              </Link>
              .
            </p>
          </footer>
        </article>
      </main>
      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
