import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import BusinessPromoKit from "@/components/shared/business-promo-kit";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import { quoteBusinessName } from "@/lib/business-name";
import {
  fetchPublishedBusinessBySlug,
  getBusinessTrustBadge,
} from "@/lib/businesses";
import {
  buildBusinessShareImageUrl,
  buildBusinessUrl,
  SITE_URL,
} from "@/lib/share-links";
import { getPublicServiceAreaBadgeText } from "@/lib/service-area";

type BusinessPromoPageProps = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 300;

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

  const title = `ערכת פרסום ל־${quoteBusinessName(business.name)} | BY+`;
  const description = `טקסטים, קישורים ונכסי שיתוף מוכנים לפרסום הכרטיס של ${quoteBusinessName(business.name)} ב־BY+ באר יעקב פלוס.`;
  const canonical = `${SITE_URL}/business/${encodeURIComponent(business.slug)}/promo`;
  const ogImage =
    buildBusinessShareImageUrl("og", {
      slug: business.slug,
      name: business.name,
      category: business.category,
      serviceAreaLabel: getPublicServiceAreaBadgeText(business),
      badge: getBusinessTrustBadge(business).label,
    }) ?? "/og.jpg";

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${business.name} | BY+ באר יעקב פלוס`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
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
    <div className="min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />
      <main
        id="main-content"
        className="relative mx-auto w-full max-w-4xl overflow-hidden px-4 py-8 sm:px-8 lg:py-12"
      >
        <nav
          aria-label="פירורי לחם"
          className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5C6B64]"
        >
          <Link
            href="/"
            className="rounded-full border border-[#E8DDD0] bg-[#FFFEFA] px-3 py-1.5 transition hover:border-[#0F8F83] hover:text-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
          >
            BY+
          </Link>
          <span aria-hidden="true" className="text-[#A89E8E]">/</span>
          <Link
            href={`/business/${business.slug}`}
            className="rounded-full border border-[#E8DDD0] bg-[#FFFEFA] px-3 py-1.5 transition hover:border-[#0F8F83] hover:text-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
          >
            {business.name}
          </Link>
          <span aria-hidden="true" className="text-[#A89E8E]">/</span>
          <span className="rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-[#14231E]">
            ערכת פרסום
          </span>
        </nav>

        <article className="relative overflow-hidden rounded-[1.5rem] border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_22px_55px_rgba(90,64,28,0.10)] sm:rounded-[2rem] sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -left-16 h-56 w-56 rounded-full bg-[#0F8F83]/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-16 h-56 w-56 rounded-full bg-[#F5C451]/15 blur-3xl"
          />

          <header className="relative space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E8D6A8] bg-[#FFF8E8] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#9A6504]">
              <PublicIcon name="send" className="h-3.5 w-3.5" />
              BY+ Promo Kit
            </span>

            <h1 className="text-2xl font-black leading-[1.15] text-[#14231E] sm:text-4xl lg:text-5xl">
              ערכת פרסום ל־{quoteBusinessName(business.name)}
            </h1>

            <p className="max-w-2xl text-sm leading-7 text-[#4F5F58] sm:text-lg sm:leading-8">
              הכרטיס שלכם ב־BY+ הוא לא רק לינק, הוא כלי שיווקי מוכן לשיתוף עם
              לקוחות, סטטוסים וקבוצות מקומיות, עם טקסטים ותמונות שאפשר לפתוח
              ולשמור.
            </p>

            <p className="inline-flex items-start gap-2 rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] px-3.5 py-2.5 text-xs leading-6 text-[#0F766E] sm:px-4 sm:py-3 sm:text-sm sm:leading-7">
              <PublicIcon
                name="shield-check"
                className="mt-0.5 h-4 w-4 shrink-0"
              />
              <span>המידע מבוסס על הכרטיס הציבורי שנבדק ידנית ב־BY+.</span>
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href={`/business/${business.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-3.5 py-2 text-sm font-bold text-[#14231E] shadow-[0_10px_22px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
              >
                <PublicIcon
                  name="external-link"
                  className="h-3.5 w-3.5 text-[#0F8F83]"
                />
                לצפייה בכרטיס הציבורי
              </Link>
            </div>

            {/* Compact, mobile-safe label. Full URL stays the source of
                truth for share/copy actions inside BusinessPromoKit. */}
            <div className="flex items-center gap-2 overflow-hidden rounded-xl border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-2">
              <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
                קישור הכרטיס
              </span>
              <span
                dir="ltr"
                title={businessUrl}
                className="min-w-0 flex-1 truncate text-left font-mono text-xs text-[#43534C]"
              >
                {`beeryaakovplus.co.il/business/${business.slug}`}
              </span>
            </div>
          </header>

          <section className="relative mt-7">
            <BusinessPromoKit
              businessName={business.name}
              slug={business.slug}
              category={business.category}
              businessId={business.id}
              serviceAreaLabel={serviceAreaLabel}
              badge={trustBadge.label}
            />
          </section>

          <footer className="relative mt-7 rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] p-4 text-sm leading-7 text-[#4F5F58] shadow-[0_10px_24px_rgba(90,64,28,0.05)] sm:p-5">
            <p>
              רוצים לעדכן פרטים בכרטיס שלכם או להוסיף שעות פעילות? אפשר לשלוח
              עדכון לבדיקה ידנית{" "}
              <Link
                href={`/join?intent=business-update&business=${encodeURIComponent(business.slug)}`}
                className="font-bold text-[#0F8F83] underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#0B766D]"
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
