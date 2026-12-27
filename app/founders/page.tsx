import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import { quoteBusinessName } from "@/lib/business-name";
import {
  fetchPublishedBusinesses,
  FOUNDER_QUOTA,
  getBusinessShortName,
  type BusinessRow,
} from "@/lib/businesses";
import { getMeaningfulNeighborhood } from "@/lib/neighborhoods";
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo/json-ld";
import {
  getPublicServiceAreaBadgeText,
  getPublicServiceModeText,
} from "@/lib/service-area";
import { buildBusinessPath, SITE_URL } from "@/lib/share-links";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_PATH = "/founders";
const PAGE_TITLE = "נבחרת המייסדים הראשונה של BY+ | באר יעקב פלוס";
const PAGE_DESCRIPTION =
  "ארכיון מחזור המייסדים הראשון של BY+. 50 העסקים ונותני השירותים הראשונים שעזרו להניח את הבסיס למאגר המקומי של באר יעקב פלוס.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: `${SITE_URL}${PAGE_PATH}`,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_PATH,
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
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/og.jpg"],
  },
};

function compareFounders(a: BusinessRow, b: BusinessRow): number {
  const ap = a.founder_position ?? Number.POSITIVE_INFINITY;
  const bp = b.founder_position ?? Number.POSITIVE_INFINITY;
  if (ap !== bp) return ap - bp;
  // Stable secondary order — earlier publication first.
  const at = a.published_at ?? a.created_at;
  const bt = b.published_at ?? b.created_at;
  return at.localeCompare(bt);
}

export default async function FoundersArchivePage() {
  const businesses = await fetchPublishedBusinesses();
  const founders = businesses
    .filter((b) => b.is_founder_business)
    .slice()
    .sort(compareFounders);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "נבחרת המייסדים הראשונה", url: PAGE_PATH },
  ]);

  return (
    <div className="min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-8 lg:py-10"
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
          <span aria-hidden="true" className="text-[#A89E8E]">
            /
          </span>
          <span className="rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-[#14231E]">
            נבחרת המייסדים הראשונה
          </span>
        </nav>

        <section
          aria-labelledby="founders-hero-title"
          className="relative mb-8 overflow-hidden rounded-[1.75rem] border border-[#E8D6A8] bg-[linear-gradient(135deg,#FFF8E8_0%,#FFFEFA_55%,#F5FBF7_100%)] shadow-[0_22px_55px_rgba(154,101,4,0.10)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#F5C451]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#0F8F83]/12 blur-3xl"
          />

          <div className="relative space-y-5 px-5 py-8 sm:px-8 sm:py-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D6A8] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#9A6504]">
              <PublicIcon name="award" className="h-3 w-3" />
              אבן דרך מקומית
            </span>

            <div className="max-w-3xl space-y-4">
              <h1
                id="founders-hero-title"
                className="text-3xl font-black leading-[1.08] text-[#14231E] sm:text-4xl lg:text-5xl"
              >
                נבחרת המייסדים הראשונה של BY+
              </h1>
              <p className="max-w-3xl text-base leading-8 text-[#4F5F58] sm:text-lg">
                {FOUNDER_QUOTA} העסקים ונותני השירותים הראשונים שעזרו להקים את
                המאגר המקומי של באר יעקב פלוס.
              </p>
            </div>

            <ul className="flex flex-wrap gap-2 text-xs font-bold">
              <li className="rounded-full border border-[#E8D6A8] bg-[#FFFFFF] px-3 py-1.5 text-[#9A6504]">
                {founders.length} / {FOUNDER_QUOTA} במחזור הראשון
              </li>
              <li className="rounded-full border border-[#BCE0D2] bg-[#F5FBF7] px-3 py-1.5 text-[#0F766E]">
                המחזור הראשון הושלם
              </li>
              <li className="rounded-full border border-[#E8DDD0] bg-[#FFFEFA] px-3 py-1.5 text-[#43534C]">
                כל עסק נבדק ידנית לפני פרסום
              </li>
            </ul>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/businesses"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-2.5 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
              >
                <PublicIcon name="layout-grid" className="h-4 w-4" />
                לכל העסקים
              </Link>
              <Link
                href="/for-businesses"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-5 py-2.5 text-sm font-bold text-[#14231E] shadow-[0_12px_26px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
              >
                <PublicIcon name="shopping-bag" className="h-4 w-4 text-[#0F8F83]" />
                לבעלי עסקים
              </Link>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="founders-explainer-title"
          className="mb-8 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] px-5 py-6 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:px-7"
        >
          <h2
            id="founders-explainer-title"
            className="text-lg font-black text-[#14231E]"
          >
            על מה מדובר
          </h2>
          <div className="mt-3 max-w-3xl space-y-3 text-sm leading-7 text-[#4F5F58]">
            <p>
              מחזור המייסדים הראשון הושלם. {FOUNDER_QUOTA} עסקים ונותני
              שירותים הצטרפו למחזור הראשון של BY+ ועזרו להניח את הבסיס למאגר
              המקומי. המאגר המקומי פתוח עכשיו לעסקים ונותני שירותים נוספים
              שמתאימים לתושבי באר יעקב, לאחר בדיקה ידנית, אך לא במסגרת נבחרת
              המייסדים הראשונה.
            </p>
            <p className="text-[#5C6B64]">
              השלב הבא: הרחבת המאגר לעסקים ושירותים נוספים שבאמת רלוונטיים
              לתושבי באר יעקב.
            </p>
          </div>
        </section>

        {founders.length > 0 ? (
          <section aria-labelledby="founders-list-title" className="mb-8">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="founders-list-title"
                className="text-xl font-black text-[#14231E]"
              >
                העסקים במחזור הראשון
              </h2>
              <p className="text-xs font-semibold text-[#5C6B64]">
                ממוין לפי מספר מייסד · לחיצה על שם פותחת את כרטיס העסק
              </p>
            </div>

            <ol
              aria-label="רשימת מייסדי המחזור הראשון"
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              {founders.map((business) => (
                <li key={business.id}>
                  <FounderArchiveCard business={business} />
                </li>
              ))}
            </ol>
          </section>
        ) : (
          <section className="mb-8 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] px-5 py-9 text-center shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:px-8">
            <p className="text-sm leading-7 text-[#4F5F58]">
              רשימת המייסדים תופיע כאן ברגע שהמאגר ייטען.
            </p>
          </section>
        )}

        <section
          aria-labelledby="founders-trust-title"
          className="mb-8 rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] px-5 py-6 sm:px-7"
        >
          <h2
            id="founders-trust-title"
            className="text-lg font-black text-[#14231E]"
          >
            שקיפות
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-7 text-[#43534C]">
            <li className="flex items-start gap-2">
              <PublicIcon
                name="shield-check"
                className="mt-1 h-4 w-4 shrink-0 text-[#0F8F83]"
              />
              <span>
                BY+ הוא מיזם פרטי ועצמאי. זה לא אתר עירייה ולא שירות עירוני.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <PublicIcon
                name="badge-check"
                className="mt-1 h-4 w-4 shrink-0 text-[#0F8F83]"
              />
              <span>
                כל העסקים בנבחרת נבדקו ידנית לפני פרסום. השמות מופיעים לפי סדר
                ההצטרפות.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <PublicIcon
                name="info"
                className="mt-1 h-4 w-4 shrink-0 text-[#0F8F83]"
              />
              <span>
                זו רשימת הצטרפות היסטורית, לא דירוג, לא תחרות ולא רשימת
                &ldquo;הכי טובים&rdquo;.
              </span>
            </li>
          </ul>
        </section>

        <section
          aria-labelledby="founders-cta-title"
          className="by-card--raised mb-4 overflow-hidden rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFF7EA] px-5 py-7 shadow-[0_18px_44px_rgba(90,64,28,0.08)] sm:px-8"
        >
          <div className="max-w-3xl space-y-4">
            <p className="text-sm font-semibold text-[#9A6504]">המאגר פתוח</p>
            <h2
              id="founders-cta-title"
              className="text-xl font-black text-[#14231E] sm:text-2xl"
            >
              רוצים להוסיף עסק למאגר המקומי?
            </h2>
            <p className="text-sm leading-7 text-[#4F5F58]">
              מחזור המייסדים הראשון הושלם, והמאגר המקומי פתוח עכשיו לעסקים
              ונותני שירותים מתאימים לאחר בדיקה ידנית. ההופעה הבסיסית בחינם,
              ועסק שאושר מקבל ערכת פרסום מוכנה לשיתוף.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/join?submitter=business&source=founders-archive-cta"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-2.5 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF7EA]"
              >
                <PublicIcon name="plus-circle" className="h-4 w-4" />
                הוספת עסק למאגר
              </Link>
              <Link
                href="/for-businesses"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-5 py-2.5 text-sm font-bold text-[#14231E] shadow-[0_12px_26px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF7EA]"
              >
                <PublicIcon name="shopping-bag" className="h-4 w-4 text-[#0F8F83]" />
                לבעלי עסקים
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}

function FounderArchiveCard({ business }: { business: BusinessRow }) {
  const shortName = getBusinessShortName(business.name);
  const detailPath = buildBusinessPath(business.slug);
  const neighborhood = getMeaningfulNeighborhood(business.neighborhood);
  const hasMeaningfulNeighborhood = neighborhood !== null;
  const serviceAreaBadge = getPublicServiceAreaBadgeText(business);
  const serviceModeText = getPublicServiceModeText(business);
  const positionLabel = business.founder_position
    ? `#${business.founder_position}`
    : "מייסד";

  return (
    <article className="group relative flex h-full flex-col gap-3 rounded-2xl border border-[#E8D6A8] bg-[#FFFEFA] p-4 shadow-[0_10px_24px_rgba(154,101,4,0.07)] transition hover:-translate-y-0.5 hover:border-[#D4A93D]">
      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className="flex h-11 min-w-[2.75rem] shrink-0 items-center justify-center rounded-xl border border-[#E8D6A8] bg-[#FFF8E8] px-2 text-base font-black text-[#9A6504]"
        >
          {positionLabel}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <Link
            href={detailPath}
            className="block break-words text-lg font-black leading-tight text-[#14231E] transition hover:text-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
          >
            {shortName || business.name}
          </Link>
          <p className="inline-flex items-center gap-1 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2 py-0.5 text-xs font-semibold text-[#0F766E]">
            <PublicIcon name="tags" className="h-3 w-3" />
            {business.category}
          </p>
        </div>
      </div>

      {hasMeaningfulNeighborhood || serviceAreaBadge || serviceModeText ? (
        <ul className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-[#43534C]">
          {hasMeaningfulNeighborhood ? (
            <li className="inline-flex items-center gap-1 rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-2 py-0.5">
              <PublicIcon
                name="map-pin"
                className="h-3 w-3 text-[#0F8F83]"
              />
              {neighborhood}
            </li>
          ) : null}
          {serviceAreaBadge ? (
            <li className="inline-flex items-center gap-1 rounded-full border border-[#BCE0D2] bg-[#F5FBF7] px-2 py-0.5 text-[#0F766E]">
              {serviceAreaBadge}
            </li>
          ) : null}
          {serviceModeText ? (
            <li className="inline-flex items-center gap-1 rounded-full border border-[#E8DDD0] bg-[#FFFEFA] px-2 py-0.5">
              {serviceModeText}
            </li>
          ) : null}
        </ul>
      ) : null}

      <Link
        href={detailPath}
        aria-label={`לכרטיס העסק של ${quoteBusinessName(shortName || business.name)}`}
        className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-[#0F8F83] transition hover:text-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
      >
        לכרטיס העסק
        <PublicIcon name="external-link" className="h-3 w-3" />
      </Link>
    </article>
  );
}
