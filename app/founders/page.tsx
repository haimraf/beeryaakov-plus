import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import {
  fetchPublishedBusinesses,
  FOUNDER_QUOTA,
  getBusinessShortName,
  type BusinessRow,
} from "@/lib/businesses";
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
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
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
          className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9EA8D3]"
        >
          <Link
            href="/"
            className="rounded-full border border-[rgba(126,139,230,0.22)] bg-white/[0.04] px-3 py-1.5 transition hover:border-[rgba(45,212,191,0.45)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            BY+
          </Link>
          <span aria-hidden="true" className="text-[#626B96]">
            /
          </span>
          <span className="rounded-full border border-[rgba(126,139,230,0.18)] bg-white/[0.035] px-3 py-1.5">
            נבחרת המייסדים הראשונה
          </span>
        </nav>

        <section
          aria-labelledby="founders-hero-title"
          className="relative mb-8 overflow-hidden rounded-3xl border border-[rgba(245,196,81,0.3)] bg-[linear-gradient(150deg,rgba(38,27,6,0.55),rgba(13,22,43,0.86),rgba(9,13,31,0.92))] shadow-[0_22px_60px_rgba(4,8,24,0.45)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#F5C451]/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#4F6FE8]/10 blur-3xl"
          />

          <div className="relative space-y-5 px-5 py-8 sm:px-8 sm:py-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(245,196,81,0.4)] bg-[rgba(245,196,81,0.12)] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#F5C451]">
              <PublicIcon name="award" className="h-3 w-3" />
              אבן דרך מקומית
            </span>

            <div className="max-w-3xl space-y-4">
              <h1
                id="founders-hero-title"
                className="text-3xl font-black leading-[1.08] text-white sm:text-4xl lg:text-5xl"
              >
                נבחרת המייסדים הראשונה של BY+
              </h1>
              <p className="max-w-3xl text-base leading-8 text-[#C8D0F2] sm:text-lg">
                {FOUNDER_QUOTA} העסקים ונותני השירותים הראשונים שעזרו להקים את
                המאגר המקומי של באר יעקב פלוס.
              </p>
            </div>

            <ul className="flex flex-wrap gap-2 text-xs font-bold">
              <li className="rounded-full border border-[rgba(245,196,81,0.35)] bg-[rgba(245,196,81,0.10)] px-3 py-1.5 text-[#F5C451]">
                {founders.length} / {FOUNDER_QUOTA} במחזור הראשון
              </li>
              <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
                המחזור הראשון הושלם
              </li>
              <li className="rounded-full border border-[rgba(126,139,230,0.28)] bg-white/[0.05] px-3 py-1.5 text-[#C8D0F2]">
                כל עסק נבדק ידנית לפני פרסום
              </li>
            </ul>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/businesses"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3.5 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="layout-grid" className="h-4 w-4" />
                לכל העסקים
              </Link>
              <Link
                href="/join?submitter=business&source=founders-archive-hero"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(99,108,200,0.32)] bg-[#1C1E33]/80 px-3.5 py-2.5 text-sm font-semibold text-[#DDE3FF] transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="plus-circle" className="h-4 w-4" />
                הוספת עסק למאגר
              </Link>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="founders-explainer-title"
          className="mb-8 rounded-3xl border border-[rgba(126,139,230,0.2)] bg-white/[0.035] px-5 py-6 sm:px-7"
        >
          <h2
            id="founders-explainer-title"
            className="text-lg font-black text-white"
          >
            על מה מדובר
          </h2>
          <div className="mt-3 max-w-3xl space-y-3 text-sm leading-7 text-[#C8D0F2]">
            <p>
              מחזור המייסדים הראשון הושלם. {FOUNDER_QUOTA} עסקים ונותני
              שירותים הצטרפו למחזור הראשון של BY+ ועזרו להניח את הבסיס למאגר
              המקומי. המאגר המקומי פתוח עכשיו לעסקים ונותני שירותים נוספים
              שמתאימים לתושבי באר יעקב, לאחר בדיקה ידנית, אך לא במסגרת נבחרת
              המייסדים הראשונה.
            </p>
            <p className="text-[#9EA8D3]">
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
                className="text-xl font-black text-white"
              >
                העסקים במחזור הראשון
              </h2>
              <p className="text-xs font-semibold text-[#9EA8D3]">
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
          <section className="mb-8 rounded-3xl border border-[rgba(126,139,230,0.2)] bg-[#0B1020]/72 px-5 py-9 text-center sm:px-8">
            <p className="text-sm leading-7 text-[#C8D0F2]">
              רשימת המייסדים תופיע כאן ברגע שהמאגר ייטען.
            </p>
          </section>
        )}

        <section
          aria-labelledby="founders-trust-title"
          className="mb-8 rounded-3xl border border-[rgba(126,139,230,0.18)] bg-white/[0.03] px-5 py-6 sm:px-7"
        >
          <h2
            id="founders-trust-title"
            className="text-lg font-black text-white"
          >
            שקיפות
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-7 text-[#C8D0F2]">
            <li className="flex items-start gap-2">
              <PublicIcon
                name="shield-check"
                className="mt-1 h-4 w-4 shrink-0 text-[#2DD4BF]"
              />
              <span>
                BY+ הוא מיזם פרטי ועצמאי. זה לא אתר עירייה ולא שירות עירוני.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <PublicIcon
                name="badge-check"
                className="mt-1 h-4 w-4 shrink-0 text-[#2DD4BF]"
              />
              <span>
                כל העסקים בנבחרת נבדקו ידנית לפני פרסום. השמות מופיעים לפי סדר
                ההצטרפות.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <PublicIcon
                name="info"
                className="mt-1 h-4 w-4 shrink-0 text-[#2DD4BF]"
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
          className="mb-4 overflow-hidden rounded-3xl border border-[rgba(99,108,200,0.24)] bg-[linear-gradient(155deg,rgba(20,24,43,0.92),rgba(9,12,25,0.96))] px-5 py-7 sm:px-8"
        >
          <div className="max-w-3xl space-y-4">
            <h2
              id="founders-cta-title"
              className="text-xl font-black text-white sm:text-2xl"
            >
              רוצים להוסיף עסק למאגר המקומי?
            </h2>
            <p className="text-sm leading-7 text-[#C8D0F2]">
              מחזור המייסדים הראשון הושלם, והמאגר המקומי פתוח עכשיו לעסקים
              ונותני שירותים מתאימים לאחר בדיקה ידנית. ההופעה הבסיסית בחינם,
              ועסק שאושר מקבל ערכת פרסום מוכנה לשיתוף.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/join?submitter=business&source=founders-archive-cta"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="plus-circle" className="h-4 w-4" />
                הוספת עסק למאגר
              </Link>
              <Link
                href="/businesses"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3.5 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="layout-grid" className="h-4 w-4" />
                לכל העסקים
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
  const neighborhood = business.neighborhood?.trim() ?? "";
  const hasMeaningfulNeighborhood =
    neighborhood.length > 0 && neighborhood !== "אחר / לא בטוח";
  const serviceAreaBadge = getPublicServiceAreaBadgeText(business);
  const serviceModeText = getPublicServiceModeText(business);
  const positionLabel = business.founder_position
    ? `#${business.founder_position}`
    : "מייסד";

  return (
    <article className="group relative flex h-full flex-col gap-3 rounded-2xl border border-[rgba(245,196,81,0.22)] bg-[#161728] p-4 transition hover:border-[rgba(245,196,81,0.45)]">
      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className="flex h-11 min-w-[2.75rem] shrink-0 items-center justify-center rounded-xl border border-[rgba(245,196,81,0.4)] bg-[rgba(245,196,81,0.10)] px-2 text-base font-black text-[#F5C451]"
        >
          {positionLabel}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <Link
            href={detailPath}
            className="block break-words text-lg font-semibold leading-tight text-[#EEF0FF] transition hover:text-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            {shortName || business.name}
          </Link>
          <p className="inline-flex items-center gap-1 rounded-full border border-[rgba(154,169,255,0.22)] px-2 py-0.5 text-xs font-medium text-[#9AA9FF]">
            <PublicIcon name="tags" className="h-3 w-3" />
            {business.category}
          </p>
        </div>
      </div>

      {hasMeaningfulNeighborhood || serviceAreaBadge || serviceModeText ? (
        <ul className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-[#9DA3C8]">
          {hasMeaningfulNeighborhood ? (
            <li className="inline-flex items-center gap-1 rounded-full border border-[rgba(99,108,200,0.22)] bg-[rgba(99,108,200,0.06)] px-2 py-0.5">
              <PublicIcon
                name="map-pin"
                className="h-3 w-3 text-[#8AB4F8]"
              />
              {neighborhood}
            </li>
          ) : null}
          {serviceAreaBadge ? (
            <li className="inline-flex items-center gap-1 rounded-full border border-[rgba(45,212,191,0.24)] bg-[rgba(45,212,191,0.06)] px-2 py-0.5 text-[#5EEAD4]">
              {serviceAreaBadge}
            </li>
          ) : null}
          {serviceModeText ? (
            <li className="inline-flex items-center gap-1 rounded-full border border-[rgba(99,108,200,0.22)] bg-white/[0.03] px-2 py-0.5">
              {serviceModeText}
            </li>
          ) : null}
        </ul>
      ) : null}

      <Link
        href={detailPath}
        aria-label={`לכרטיס העסק של ${shortName || business.name}`}
        className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-[#2DD4BF] transition hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
      >
        לכרטיס העסק
        <PublicIcon name="external-link" className="h-3 w-3" />
      </Link>
    </article>
  );
}
