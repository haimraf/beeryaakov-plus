import type { Metadata } from "next";
import Link from "next/link";

import PublishedBusinessCard from "@/components/home/published-business-card";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import TrackedLink from "@/components/shared/tracked-link";
import { compareBusinessesByAvailability } from "@/lib/availability";
import { fetchPublishedBusinesses } from "@/lib/businesses";
import {
  DEFERRED_ADDITIONAL_CATEGORY_NOTE,
  getAdditionalBusinessCategories,
  getVisibleCategories,
} from "@/lib/categories";
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo/json-ld";
import {
  buildBusinessOwnerInviteShareUrl,
  SITE_URL,
} from "@/lib/share-links";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_PATH = "/businesses";
const PAGE_TITLE = "עסקים בבאר יעקב | BY+ באר יעקב פלוס";
const PAGE_DESCRIPTION =
  "מדריך מקומי קצר ומעודכן לעסקים בבאר יעקב — שירותים מקומיים, כרטיסי עסק עם וואטסאפ, חיוג וניווט. כל עסק נבדק ידנית לפני פרסום.";

export async function generateMetadata(): Promise<Metadata> {
  return {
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
}

export default async function BusinessesIndexPage() {
  const businesses = (await fetchPublishedBusinesses())
    .slice()
    .sort(compareBusinessesByAvailability);
  const categories = getVisibleCategories(businesses);
  const additionalCategories = getAdditionalBusinessCategories(businesses);
  const totalCategoryCount = categories.length + additionalCategories.length;
  const hasBusinesses = businesses.length > 0;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "כל העסקים", url: PAGE_PATH },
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
            כל העסקים
          </span>
        </nav>

        <section className="mb-7 overflow-hidden rounded-3xl border border-[rgba(99,108,200,0.2)] bg-[linear-gradient(155deg,rgba(20,24,43,0.92),rgba(9,12,25,0.96))] shadow-[0_22px_70px_rgba(0,0,0,0.32)]">
          <div className="space-y-4 px-5 py-7 sm:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
              המדריך המקומי
            </p>

            <div className="max-w-3xl space-y-4">
              <div className="space-y-4">
                <h1 className="text-3xl font-black leading-[1.08] text-white sm:text-4xl lg:text-5xl">
                  כל העסקים בבאר יעקב
                </h1>
                <p className="max-w-3xl text-base leading-8 text-[#C8D0F2] sm:text-lg">
                  מדריך מקומי קצר, נקי ומעודכן לעסקים ושירותים בבאר יעקב. כל מה
                  שצריך — בוואטסאפ, בחיוג או בניווט לבית העסק, עם כרטיסים שנוח
                  לשתף כשמישהו מבקש המלצה.
                </p>
              </div>
            </div>

            <ul className="flex flex-wrap gap-2 text-xs font-bold">
              <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
                {businesses.length} עסקים פעילים
              </li>
              <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
                {totalCategoryCount} תחומים במאגר
              </li>
              <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
                נבדק ידנית לפני פרסום
              </li>
            </ul>

            <p className="inline-flex max-w-full items-center gap-2 rounded-2xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-4 py-2 text-sm font-bold text-[#5EEAD4]">
              מישהו ביקש המלצה? שולחים כרטיס BY+.
            </p>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[rgba(126,139,230,0.22)] bg-white/[0.035] px-4 py-3 text-xs leading-6 text-[#C8D0F2] sm:text-sm">
              <PublicIcon
                name="clock"
                className="h-4 w-4 shrink-0 text-[#2DD4BF]"
              />
              <p className="min-w-0 flex-1">
                מחפשים עסק שפועל עכשיו? בעמוד הבית אפשר לסנן לפי עסקים עם שעות
                מובנות.
              </p>
              <Link
                href="/"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1 text-xs font-bold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                עברו לחיפוש בעמוד הבית
              </Link>
            </div>
          </div>

          <div className="border-t border-[rgba(126,139,230,0.16)] bg-white/[0.035] px-5 py-4 sm:px-8">
            <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-white">
                  מכירים עסק שחייב להופיע כאן?
                </p>
                <p className="text-xs leading-6 text-[#9EA8D3]">
                  אפשר להמליץ עליו לבדיקה, או לשלוח לו את BY+.{" "}
                  <TextHighlight>ההופעה הבסיסית בחינם</TextHighlight> ונבדקת
                  ידנית.
                </p>
                <p className="text-xs leading-6 text-[#9EA8D3]">
                  מתאים גם למאמני כושר, פילאטיס, יוגה, תזונה, טיפולי גוף
                  ונותני שירותים באזור באר יעקב.
                </p>
              </div>

              <Link
                href="/join?source=businesses-inline"
                className="inline-flex w-full items-center justify-center rounded-xl border border-[rgba(79,111,232,0.34)] bg-[rgba(79,111,232,0.12)] px-3.5 py-2.5 text-sm font-semibold text-[#C7D2FE] transition hover:bg-[rgba(79,111,232,0.18)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] sm:w-auto sm:py-2"
              >
                הוספת עסק / המלצה
              </Link>

              <TrackedLink
                href={buildBusinessOwnerInviteShareUrl()}
                eventName="invite_business_click"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3.5 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] sm:w-auto sm:py-2"
              >
                שלחו את BY+ לעסק
              </TrackedLink>
            </div>
          </div>
        </section>

        {categories.length > 0 || additionalCategories.length > 0 ? (
          <section
            aria-labelledby="businesses-categories-title"
            className="mb-7 rounded-3xl border border-[rgba(126,139,230,0.18)] bg-white/[0.035] px-5 py-5 sm:px-7"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="businesses-categories-title"
                className="text-lg font-black text-white"
              >
                קטגוריות
              </h2>
              <p className="text-xs font-semibold text-[#9EA8D3]">
                כל קטגוריה מובילה לעמוד ייעודי עם העסקים שבה.
              </p>
            </div>

            {categories.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {categories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/category/${category.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(126,139,230,0.24)] bg-[#0B1020]/64 px-3 py-1.5 text-sm font-bold text-[#C8D0F2] transition hover:border-[rgba(45,212,191,0.45)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    >
                      <PublicIcon name="tags" className="h-3.5 w-3.5 text-[#2DD4BF]" />
                      <span>{category.name}</span>
                      <span className="rounded-full bg-[rgba(79,111,232,0.18)] px-2 py-0.5 text-[11px] font-black text-[#AFC0FF]">
                        {category.count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}

            {additionalCategories.length > 0 ? (
              <div className="mt-5 border-t border-[rgba(126,139,230,0.14)] pt-4">
                <p className="text-xs font-semibold text-[#9EA8D3]">
                  תחומים נוספים שעלו מתוך עסקים שכבר במאגר
                </p>
                <ul
                  aria-label="קטגוריות נוספות"
                  className="mt-3 flex flex-wrap gap-2"
                >
                  {additionalCategories.map((category) => {
                    if (category.slug && !category.deferred) {
                      return (
                        <li key={category.name}>
                          <Link
                            href={`/category/${category.slug}`}
                            className="inline-flex items-center gap-2 rounded-full border border-[rgba(126,139,230,0.24)] bg-white/[0.04] px-3.5 py-2 text-sm font-semibold text-[#C8D0F2] transition hover:border-[rgba(45,212,191,0.45)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                          >
                            <span>{category.name}</span>
                            <span className="rounded-full bg-[rgba(79,111,232,0.18)] px-2 py-0.5 text-[11px] font-black text-[#AFC0FF]">
                              {category.count}
                            </span>
                          </Link>
                        </li>
                      );
                    }
                    return (
                      <li key={category.name}>
                        <span
                          aria-disabled="true"
                          title={
                            category.deferred
                              ? DEFERRED_ADDITIONAL_CATEGORY_NOTE
                              : undefined
                          }
                          className="inline-flex items-center gap-2 rounded-full border border-dashed border-[rgba(126,139,230,0.28)] bg-white/[0.025] px-3.5 py-2 text-sm font-semibold text-[#9EA8D3]"
                        >
                          <span>{category.name}</span>
                          <span className="rounded-full bg-[rgba(79,111,232,0.14)] px-2 py-0.5 text-[11px] font-black text-[#AFC0FF]">
                            {category.count}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {additionalCategories.some((category) => category.deferred) ? (
                  <p className="mt-3 text-xs leading-6 text-[#7A82A8]">
                    {DEFERRED_ADDITIONAL_CATEGORY_NOTE}
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>
        ) : null}

        {hasBusinesses ? (
          <section aria-labelledby="businesses-list-title">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="businesses-list-title"
                className="text-xl font-black text-white"
              >
                עסקים שעלו ל־BY+
              </h2>
              <p className="text-xs font-semibold text-[#9EA8D3]">
                {businesses.length} עסקים פעילים · {totalCategoryCount} תחומים
                במאגר · נבדקו ידנית לפני פרסום
              </p>
            </div>

            <ul
              aria-label="רשימת עסקים"
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              {businesses.map((business) => (
                <li key={business.id}>
                  <PublishedBusinessCard
                    business={business}
                    source="businesses_index"
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section
            aria-labelledby="businesses-empty-title"
            className="rounded-3xl border border-[rgba(126,139,230,0.2)] bg-[#0B1020]/72 px-5 py-9 text-center sm:px-8"
          >
            <div className="mx-auto max-w-xl space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
                המאגר עוד נבנה
              </p>
              <h2
                id="businesses-empty-title"
                className="text-xl font-semibold text-[#EEF0FF] sm:text-2xl"
              >
                לא מצאנו עדיין עסק מתאים.
              </h2>
              <p className="text-sm leading-7 text-[#C8D0F2]">
                מכירים עסק כזה בבאר יעקב? שלחו לנו המלצה או העבירו לבעל העסק
                את BY+. אנחנו נבדוק ידנית לפני פרסום.
              </p>
              <p className="rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-4 py-3 text-sm leading-7 text-[#C8D0F2]">
                <span className="font-semibold text-[#5EEAD4]">בעל עסק?</span>{" "}
                ההופעה הבסיסית ב־BY+ היא בחינם. כל כרטיס עובר בדיקה ידנית לפני
                פרסום.
              </p>
              <p className="text-xs leading-6 text-[#5B6080]">
                המאגר המקומי ממשיך לגדול — עסק שחסר כאן היום יכול להיות העסק
                שתושב יחפש מחר.
              </p>
              <div className="flex flex-col items-stretch justify-center gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
                <TrackedLink
                  href="/join?source=businesses-empty-recommend"
                  eventName="zero_search_invite_click"
                  className="inline-flex justify-center rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2"
                >
                  המליצו על עסק
                </TrackedLink>
                <TrackedLink
                  href={buildBusinessOwnerInviteShareUrl()}
                  eventName="invite_business_click"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex justify-center rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3.5 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2"
                >
                  שלחו את BY+ לעסק
                </TrackedLink>
                <Link
                  href="/join?source=businesses-empty-owner"
                  className="inline-flex justify-center rounded-xl border border-[rgba(99,108,200,0.32)] bg-[#1C1E33]/80 px-3.5 py-2.5 text-sm font-semibold text-[#DDE3FF] transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2"
                >
                  הוספת עסק בחינם
                </Link>
              </div>
            </div>
          </section>
        )}

        <section
          aria-labelledby="businesses-about-title"
          className="mt-10 rounded-3xl border border-[rgba(126,139,230,0.18)] bg-white/[0.03] px-5 py-6 sm:px-7"
        >
          <h2
            id="businesses-about-title"
            className="text-lg font-black text-white"
          >
            למה BY+?
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#C8D0F2]">
            הפלטפורמה נבנתה כדי לעזור לתושבי באר יעקב למצוא במהירות עסקים,
            נותני שירות ומקומות בילוי — בלי רעשי רקע, בלי דירוגים מזויפים ובלי
            עומס מיותר. כל כרטיס עסק מרכז את פרטי הקשר, הניווט ואפשרויות
            השיתוף במקום אחד נקי ונוח.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/how-it-works"
              className="inline-flex rounded-xl border border-[rgba(99,108,200,0.32)] bg-[#1C1E33]/80 px-3.5 py-2 text-sm font-semibold text-[#DDE3FF] transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              איך זה עובד?
            </Link>
            <Link
              href="/join?source=businesses-bottom"
              className="inline-flex rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3.5 py-2 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              הוספת עסק / המלצה
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
