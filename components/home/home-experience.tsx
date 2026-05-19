import Link from "next/link";

import BusinessCardClickTracker from "@/components/shared/business-card-click-tracker";
import HomeSearchIsland, { type SearchableBusiness } from "@/components/home/home-search-island";
import { HomeBusinessOwnerInviteLink, HomeSubmitBusinessLink } from "@/components/home/home-tracked-cta";
import PublishedBusinessCard from "@/components/home/published-business-card";
import SpotlightBusinessCard from "@/components/home/spotlight-business-card";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { countPublishedFounders, FOUNDER_QUOTA, type BusinessRow } from "@/lib/businesses";
import { compareBusinessesByAvailability } from "@/lib/availability";
import { getVisibleCategories, normalizeBusinessCategoryName, type VisibleCategory } from "@/lib/categories";
import { buildBusinessOwnerInviteShareUrl, buildBusinessPath } from "@/lib/share-links";

type Props = { publishedBusinesses: BusinessRow[] };

// Fallback quick-search chips for the empty pre-launch state, when we have
// no real categories to show yet. Values are intentionally common queries
// that map to typical neighborhood needs.
const FALLBACK_QUICK_SUGGESTIONS = [
  "קפה",
  "טכנאי מזגנים",
  "מספרה",
  "אופטיקה",
];

const trustSignals = [
  "יוזמה פרטית ועצמאית",
  "נבדק ידנית",
  "מדריך מקומי עצמאי",
  "לעסקים ונותני שירותים: הופעה בסיסית ללא עלות",
];

const trustSignalIcons = ["map-pin", "shield-check", "sparkles"] as const;

function normalize(value: string): string { return value.trim().toLowerCase(); }

function buildSearchableBusiness(business: BusinessRow): SearchableBusiness {
  return { business, haystack: normalize([business.name, business.description, business.address ?? "", business.neighborhood ?? "", business.category].join(" ")), normalizedCategory: normalizeBusinessCategoryName(business.category) };
}

function getNewThisWeekBusinesses(items: BusinessRow[]): BusinessRow[] {
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

  return items
    .filter((business) => {
      const timestamp = getBusinessFreshnessTimestamp(business);
      return timestamp !== null && timestamp >= sevenDaysAgo && timestamp <= now;
    })
    .sort(
      (a, b) =>
        (getBusinessFreshnessTimestamp(b) ?? 0) -
        (getBusinessFreshnessTimestamp(a) ?? 0)
    )
    .slice(0, 6);
}

function getBusinessFreshnessTimestamp(business: BusinessRow): number | null {
  const raw = business.published_at ?? business.updated_at;
  if (!raw) {
    return null;
  }
  const timestamp = new Date(raw).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}
export default function HomeExperience({ publishedBusinesses }: Props) {
  const visibleCategories = getVisibleCategories(publishedBusinesses);
  const sortedPublishedBusinesses = [...publishedBusinesses].sort(compareBusinessesByAvailability);
  const searchableBusinesses = sortedPublishedBusinesses.map(buildSearchableBusiness);
  const recentBusinesses = sortedPublishedBusinesses.slice(0, 7);
  const featuredBusiness = recentBusinesses[0] ?? null;
  const supportingBusinesses = recentBusinesses.slice(1);
  const newThisWeekBusinesses = getNewThisWeekBusinesses(sortedPublishedBusinesses);
  const hasPublishedBusinesses = publishedBusinesses.length > 0;
  const publishedFounderCount = countPublishedFounders(publishedBusinesses);
  const quickSuggestions = visibleCategories.length > 0 ? visibleCategories.map((category) => category.name).slice(0, 5) : FALLBACK_QUICK_SUGGESTIONS;

  return (
    <HomeSearchIsland
      publishedBusinesses={sortedPublishedBusinesses}
      searchableBusinesses={searchableBusinesses}
      quickSuggestions={quickSuggestions}
      heroContent={<HeroContent />}
      introContent={<><ValuePropSection /><LocalPulseSection publishedBusinesses={publishedBusinesses} /></>}
      alwaysBeforeResultsContent={<><CategorySection visibleCategories={visibleCategories} />{hasPublishedBusinesses ? <FounderMilestoneV2 totalCount={publishedBusinesses.length} founderCount={publishedFounderCount} /> : null}</>}
      idleBeforeResultsContent={<NewThisWeekSection newThisWeekBusinesses={newThisWeekBusinesses} />}
      preResultsCta={<SendOwnerSection />}
      idleResultsContent={<RecentBusinessesSection featuredBusiness={featuredBusiness} supportingBusinesses={supportingBusinesses} sortedPublishedBusinesses={sortedPublishedBusinesses} recentBusinesses={recentBusinesses} />}
      afterResultsContent={<JoinByplusSection />}
    />
  );
}

function HeroContent() { return (
          <div className="space-y-5">
            <div className="space-y-3">
              <p className="text-sm font-black text-[#4F6FE8] motion-safe:md:by-fade-up">
                BY+ | המדריך המקומי של באר יעקב
              </p>
              <p className="text-sm font-medium text-[#9DA3C8] motion-safe:md:by-fade-up">
                יוזמה פרטית ועצמאית, לא שירות עירוני
              </p>
              <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight text-[#EEF0FF] sm:text-5xl">
                <TextHighlight>התשובה שלכם ב-10 שניות</TextHighlight>. בלי חפירות, בלי רעש.
              </h1>
              <p className="max-w-xl text-base leading-7 text-[#9DA3C8] sm:text-lg">
                BY+ הוא הפורטל המקומי והעצמאי החדש של העיר. המטרה שלנו פשוטה:
                לאפשר לכם למצוא כל עסק, שירות או בעל מקצוע בבאר יעקב במהירות שיא.
              </p>
              <div className="max-w-xl rounded-2xl border motion-safe:md:by-fade-up-3 border-[rgba(45,212,191,0.24)] bg-[linear-gradient(130deg,rgba(45,212,191,0.10),rgba(79,111,232,0.08))] px-4 py-3 text-sm leading-7 text-[#C3C8E8] shadow-[0_18px_40px_rgba(13,17,42,0.38)] backdrop-blur">
                <span className="font-semibold text-[#2DD4BF]">
                  גדל בהדרגה:
                </span>{" "}
                קודם איכות, אחר כך כמות. עסקים ונותני שירותים מוצגים באתר רק לאחר בדיקה ואישור.
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border motion-safe:md:by-fade-up-3 border-[rgba(99,102,241,0.22)] bg-[rgba(8,17,34,0.42)] p-3 backdrop-blur">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#94A3B8]">עקרונות המערכת</p>
              <ul className="flex flex-wrap gap-2 text-sm text-[#9DA3C8]" aria-label="עקרונות BY+">
                {trustSignals.map((signal) => (
                  <li
                    key={signal}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(99,108,200,0.26)] bg-[rgba(22,23,40,0.78)] px-3.5 py-2 shadow-[0_6px_20px_rgba(8,12,30,0.35)]"
                  >
                    <PublicIcon
                      name={getTrustSignalIcon(signal)}
                      className="h-3.5 w-3.5 text-[#2DD4BF]"
                    />
                    {signal}
                  </li>
                ))}
              </ul>
            </div>
          </div>
  ); }
function ValuePropSection() { return (
      <section
        aria-labelledby="value-prop-title"
        className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 lg:py-8"
      >
        <div className="rounded-3xl border border-[rgba(45,212,191,0.32)] bg-[linear-gradient(150deg,rgba(13,22,43,0.86),rgba(20,30,58,0.7),rgba(9,13,31,0.92))] p-6 shadow-[0_18px_55px_rgba(4,8,24,0.42)] backdrop-blur-xl sm:p-7">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
              למה BY+?
            </p>
            <h2
              id="value-prop-title"
              className="text-2xl font-black leading-tight text-[#EEF0FF] sm:text-3xl"
            >
              מחפשים עסק, שירות או בעל מקצוע בבאר יעקב והסביבה?
            </h2>
            <p className="text-base leading-7 text-[#C8CEDA] sm:text-lg">
              פה תמצאו את התשובה: מסודרת, מאומתת, במקום אחד.
            </p>
            <p className="text-sm leading-7 text-[#9DA3C8] sm:text-base">
              יש מקומות שטובים לשיחה של הרגע. BY+ נבנה בשביל התשובה שנשארת:
              כרטיסים מסודרים, מידע שנבדק ידנית, וחיפוש שאפשר לחזור אליו גם מחר.
            </p>
          </div>
          <ul
            aria-label="המאפיינים של המדריך"
            className="mt-5 flex flex-wrap gap-2 border-t border-[rgba(99,108,200,0.18)] pt-4 text-xs font-semibold"
          >
            <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
              מסודר לפי קטגוריות
            </li>
            <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
              מאומת ע&quot;י הצוות
            </li>
            <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
              עדכני
            </li>
          </ul>
        </div>
      </section>
  ); }
function CategorySection({ visibleCategories }: { visibleCategories: VisibleCategory[] }) { if (visibleCategories.length === 0) return null; return (
          <section className="space-y-5 rounded-3xl border border-[rgba(99,102,241,0.3)] bg-[linear-gradient(150deg,rgba(13,22,43,0.78),rgba(18,30,58,0.64))] p-5 shadow-[0_18px_55px_rgba(4,8,24,0.42)] backdrop-blur-xl" aria-labelledby="categories-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#4F6FE8]">קטגוריות בעיר</p>
                <h2
                  id="categories-title"
                  className="text-xl font-black text-slate-950 dark:text-[#EEF0FF]"
                >
                  מה מחפשים היום?
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {visibleCategories.map((category) => {
                const isActive = false;
                return (
                  <Link
                    key={category.slug}
                    href={`/category/${category.slug}`}
                    className={`group rounded-2xl border px-3 py-2.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] ${isActive
                      ? "border-[#4F6FE8] bg-[linear-gradient(140deg,rgba(79,111,232,0.25),rgba(99,102,241,0.14))] text-[#EEF0FF]"
                      : "border-[rgba(99,108,200,0.25)] bg-[rgba(17,24,39,0.76)] text-[#9DA3C8] hover:border-[rgba(99,108,200,0.5)] hover:text-[#EEF0FF]"
                      }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] transition group-hover:text-[#C7D2FE]">
                      <PublicIcon name="tags" className="h-3.5 w-3.5" />
                      קטגוריה
                    </span>
                    <span className="mt-0.5 block text-base">{category.name}</span>
                  </Link>
                );
              })}
            </div>
          </section>
  ); }
function NewThisWeekSection({ newThisWeekBusinesses }: { newThisWeekBusinesses: BusinessRow[] }) { if (newThisWeekBusinesses.length === 0) return null; return (
          <section
            className="space-y-3"
            aria-labelledby="new-this-week-title"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#4F6FE8]">
                  עדכונים חיים
                </p>
                <h2
                  id="new-this-week-title"
                  className="text-xl font-semibold text-[#EEF0FF]"
                >
                  חדש השבוע ב־BY+
                </h2>
              </div>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {newThisWeekBusinesses.map((business) => (
                <li key={business.id}>
                  <NewThisWeekCard business={business} />
                </li>
              ))}
            </ul>
          </section>
  ); }
function SendOwnerSection() { return (
        <section
          className="grid gap-4 rounded-2xl border border-[rgba(34,230,210,0.3)] bg-[linear-gradient(140deg,rgba(20,184,166,0.12),rgba(99,102,241,0.1))] p-5 shadow-[0_16px_40px_rgba(8,17,34,0.35)] sm:grid-cols-[1fr_auto] sm:items-center"
          aria-labelledby="send-owner-title"
        >
          <div className="space-y-1">
            <h2
              id="send-owner-title"
              className="text-lg font-semibold text-[#EEF0FF]"
            >
              מכירים עסק או נותן שירות שחייבים להופיע כאן?
            </h2>
            <p className="text-sm leading-6 text-[#9DA3C8]">
              שלחו להם את BY+.{" "}
              <TextHighlight>ההופעה הבסיסית בחינם</TextHighlight> ונבדקת ידנית.
            </p>
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[rgba(45,212,191,0.28)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-xs font-bold text-[#A5F0E1]">
              <PublicIcon name="sparkles" className="h-3.5 w-3.5" />
              עסק או נותן שירות שאושר מקבל גם ערכת פרסום מוכנה - טקסטים ונכסים לשיתוף.
            </p>
          </div>
          <HomeBusinessOwnerInviteLink
              href={buildBusinessOwnerInviteShareUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full justify-center rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3.5 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:w-auto sm:py-2"
            >
            שלחו את BY+ לעסק
          </HomeBusinessOwnerInviteLink>
        </section>
  ); }
function RecentBusinessesSection({ featuredBusiness, supportingBusinesses, sortedPublishedBusinesses, recentBusinesses }: { featuredBusiness: BusinessRow | null; supportingBusinesses: BusinessRow[]; sortedPublishedBusinesses: BusinessRow[]; recentBusinesses: BusinessRow[]; }) { return (
          <section
            className="space-y-4"
            aria-labelledby="recent-businesses-title"
          >
            <p className="text-sm font-semibold text-[#4F6FE8]">המאגר המקומי</p>
            <h2
              id="recent-businesses-title"
              className="text-xl font-semibold text-[#EEF0FF]"
            >
              העסקים המקומיים שכבר קיבלו חותמת BY+
            </h2>
            <p className="text-sm leading-7 text-[#9DA3C8]">
              טעימה מהמאגר. לרשימה המלאה לחצו על{" "}
              <Link
                href="/businesses"
                className="font-medium text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.32)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                לכל העסקים
              </Link>
              .
            </p>
            {featuredBusiness ? (
              <div className="space-y-4">
                <SpotlightBusinessCard business={featuredBusiness} />
                {supportingBusinesses.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold tracking-[0.14em] text-[#94A3B8]">עוד עסקים שאושרו</p>
                    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {supportingBusinesses.map((business) => (
                        <li key={business.id}>
                          <PublishedBusinessCard business={business} source="homepage" />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {sortedPublishedBusinesses.length > recentBusinesses.length ? (
                  <div className="flex justify-center pt-2">
                    <Link
                      href="/businesses"
                      className="inline-flex rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-4 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
                    >
                      לכל העסקים שעלו ל־BY+
                    </Link>
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>
  ); }
function JoinByplusSection() { return (
        <section
          id="join-byplus"
          className="grid gap-5 rounded-3xl border border-[rgba(45,212,191,0.28)] bg-[linear-gradient(140deg,rgba(20,184,166,0.12),rgba(99,102,241,0.1))] p-6 shadow-[0_16px_45px_rgba(8,17,34,0.35)] sm:grid-cols-[1fr_auto] sm:items-center"
          aria-labelledby="join-title"
        >
          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#4F6FE8]">
              הצטרפות ל־BY+
            </p>
            <h2
              id="join-title"
              className="text-2xl font-black leading-tight text-[#EEF0FF]"
            >
              מכירים עסק, בעל מקצוע או נותן שירות שצריך להופיע כאן?
            </h2>
            <p className="max-w-2xl text-sm leading-7 text-[#9DA3C8] sm:text-base">
              המליצו או הגישו עסק, בעל מקצוע או נותן שירות לבדיקה. ההופעה הבסיסית בחינם,
              וכל פרט נבדק ידנית לפני פרסום.
            </p>
            <Link
              href="/tools"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-xs font-semibold text-[#A7F3D0] transition hover:-translate-y-0.5 hover:border-[rgba(45,212,191,0.5)] hover:text-[#5EEAD4] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              <PublicIcon name="sparkles" className="h-3.5 w-3.5" />
              <span>
                חדש: כלים קצרים לתושבים ולעסקים - צ׳קליסטים, מדריכים וערכת
                פרסום לעסק.
              </span>
            </Link>
            <div className="flex flex-wrap gap-3 text-sm">
              <Link
                href="/how-it-works"
                className="font-semibold text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF]"
              >
                איך זה עובד?
              </Link>
              <Link
                href="/about"
                className="font-semibold text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF]"
              >
                על המיזם
              </Link>
              <Link
                href="/join?source=health-fitness-invite"
                className="font-semibold text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF]"
              >
                כושר ותנועה
              </Link>
            </div>
          </div>

          <HomeSubmitBusinessLink
            href="/join?source=homepage-cta"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_26px_rgba(79,111,232,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(79,111,232,0.32)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] active:scale-95 sm:w-auto"
          >
            הגישו עסק / המלצה
          </HomeSubmitBusinessLink>
        </section>
  ); }

function LocalPulseSection({
  publishedBusinesses,
}: {
  publishedBusinesses: BusinessRow[];
}) {
  const totalCount = publishedBusinesses.length;

  return (
    <section
      className="border-b border-[rgba(99,108,200,0.14)] bg-[#0D0E1A] px-4 py-8 transition-colors sm:px-8"
      aria-labelledby="local-pulse-title"
    >
      <div className="mx-auto w-full max-w-6xl space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
            הדופק המקומי
          </p>
          <h2
            id="local-pulse-title"
            className="text-2xl font-black leading-tight text-[#EEF0FF] sm:text-3xl"
          >
            הדופק המקומי של BY+
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-[#9DA3C8] sm:text-base">
            מה חדש, מה חסר, ומה כדאי לשלוח לעסק או לנותן השירות הבא, בלי רעש ובלי לחפש מחדש כל פעם.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <article className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[rgba(99,102,241,0.3)] bg-[linear-gradient(150deg,rgba(13,22,43,0.86),rgba(20,30,58,0.7))] p-4 shadow-[0_14px_40px_rgba(4,8,24,0.32)] backdrop-blur-xl">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(99,108,200,0.32)] bg-[rgba(22,23,40,0.78)] px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#C8D0F2]">
                <PublicIcon name="layout-grid" className="h-3 w-3 text-[#9AA9FF]" />
                המאגר
              </span>
              <h3 className="text-base font-black leading-6 text-[#EEF0FF]">
                {totalCount} עסקים ונותני שירותים כבר במאגר
              </h3>
              <p className="text-xs leading-6 text-[#9DA3C8]">
                מאגר מקומי שנבנה ידנית, כרטיס אחרי כרטיס, כדי שתושבים ימצאו תשובה מהר.
              </p>
            </div>
            <Link
              href="/businesses"
              className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[rgba(99,102,241,0.32)] bg-[rgba(79,111,232,0.10)] px-3 py-1.5 text-xs font-semibold text-[#9AA9FF] transition hover:-translate-y-0.5 hover:bg-[rgba(79,111,232,0.18)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              <PublicIcon name="search" className="h-3.5 w-3.5" />
              לכל העסקים
            </Link>
          </article>

          <article className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[rgba(99,102,241,0.3)] bg-[linear-gradient(150deg,rgba(13,22,43,0.86),rgba(20,30,58,0.7))] p-4 shadow-[0_14px_40px_rgba(4,8,24,0.32)] backdrop-blur-xl">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(99,108,200,0.32)] bg-[rgba(22,23,40,0.78)] px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#C8D0F2]">
                <PublicIcon name="search" className="h-3 w-3 text-[#9AA9FF]" />
                חסר במאגר?
              </span>
              <h3 className="text-base font-black leading-6 text-[#EEF0FF]">
                חסר במאגר?
              </h3>
              <p className="text-xs leading-6 text-[#9DA3C8]">
                חיפשתם עסק, נותן שירות או בעל מקצוע ולא מצאתם? שלחו לנו שם, תחום או קישור ונבדוק ידנית.
              </p>
            </div>
            <HomeSubmitBusinessLink
              href="/join?source=local-pulse-missing"
              className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[rgba(99,102,241,0.32)] bg-[rgba(79,111,232,0.10)] px-3 py-1.5 text-xs font-semibold text-[#9AA9FF] transition hover:-translate-y-0.5 hover:bg-[rgba(79,111,232,0.18)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              <PublicIcon name="send" className="h-3.5 w-3.5" />
              דווחו מה חסר
            </HomeSubmitBusinessLink>
          </article>

          <article className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[rgba(45,212,191,0.32)] bg-[linear-gradient(150deg,rgba(20,184,166,0.12),rgba(13,22,43,0.86))] p-4 shadow-[0_14px_40px_rgba(4,8,24,0.32)] backdrop-blur-xl">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.10)] px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#5EEAD4]">
                <PublicIcon name="send" className="h-3 w-3" />
                מכירים עסק או נותן שירות טוב?
              </span>
              <h3 className="text-base font-black leading-6 text-[#EEF0FF]">
                מכירים עסק או נותן שירות טוב?
              </h3>
              <p className="text-xs leading-6 text-[#9DA3C8]">
                פוסט נעלם. כרטיס BY+ נשאר. שלחו לבעל העסק או לנותן השירות הצטרפות בסיסית בחינם.
              </p>
            </div>
            <HomeBusinessOwnerInviteLink
              href={buildBusinessOwnerInviteShareUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] transition hover:-translate-y-0.5 hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              <PublicIcon name="whatsapp" className="h-3.5 w-3.5" />
              שלחו לעסק
            </HomeBusinessOwnerInviteLink>
          </article>
        </div>
      </div>
    </section>
  );
}

function NewThisWeekCard({ business }: { business: BusinessRow }) {
  return (
    <BusinessCardClickTracker
      href={buildBusinessPath(business.slug)}
      businessSlug={business.slug}
      businessName={business.name}
      category={business.category}
      source="homepage"
      className="group block h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:border-teal-300 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-slate-50 dark:border-[rgba(99,108,200,0.18)] dark:bg-[#161728] dark:shadow-[0_12px_30px_rgba(0,0,0,0.18)] dark:hover:border-[rgba(45,212,191,0.35)] dark:focus:ring-offset-[#0D0E1A]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-bold text-[#4F6FE8] dark:text-[#9AA9FF]">
            {business.category}
          </p>
          <h3 className="break-words text-base font-black leading-7 text-slate-950 transition group-hover:text-[#4F6FE8] dark:text-[#EEF0FF] dark:group-hover:text-[#2DD4BF]">
            {business.name}
          </h3>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[rgba(45,212,191,0.35)] bg-[radial-gradient(circle_at_30%_20%,rgba(45,212,191,0.22),rgba(79,111,232,0.12))] px-2.5 py-1 text-xs font-semibold text-[#2DD4BF]">
          <PublicIcon name="sparkles" className="h-3 w-3" />
          חדש
        </span>
      </div>
      <p className="mt-2 line-clamp-2 text-xs leading-6 text-slate-500 dark:text-[#9DA3C8]">
        {business.description}
      </p>
    </BusinessCardClickTracker>
  );
}

function getTrustSignalIcon(signal: string) {
  const index = trustSignals.indexOf(signal);
  return trustSignalIcons[index] ?? "shield-check";
}

function FounderMilestoneV2({
  totalCount,
  founderCount,
}: {
  totalCount: number;
  founderCount: number;
}) {
  const safeFounderCount = Math.max(
    0,
    Math.min(founderCount, FOUNDER_QUOTA)
  );
  const founderRemaining = Math.max(0, FOUNDER_QUOTA - safeFounderCount);
  const cohortClosed = founderRemaining === 0;
  const milestoneHeadline = cohortClosed
    ? "מחזור המייסדים הראשון הושלם"
    : "נבחרת המייסדים נבנית עכשיו";
  const milestoneBody = cohortClosed
    ? `${safeFounderCount} עסקים ונותני שירותים הצטרפו למחזור הראשון של BY+. המאגר המקומי פתוח עכשיו לעסקים ונותני שירותים נוספים שמתאימים לתושבי באר יעקב, לאחר בדיקה ידנית.`
    : "המאגר המקומי ממשיך לקבל עסקים ונותני שירותים מתאימים לאחר בדיקה ידנית.";

  return (
    <section
      aria-labelledby="founder-milestone-v2-title"
      className="relative overflow-hidden rounded-3xl border border-[rgba(245,196,81,0.36)] bg-[linear-gradient(150deg,rgba(38,27,6,0.55),rgba(13,22,43,0.86),rgba(9,13,31,0.92))] p-5 shadow-[0_22px_60px_rgba(4,8,24,0.45)] backdrop-blur-xl sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#F5C451]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#4F6FE8]/10 blur-3xl"
      />

      <div className="relative grid gap-5 sm:grid-cols-[1fr_auto] sm:items-start">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(245,196,81,0.4)] bg-[rgba(245,196,81,0.12)] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#F5C451]">
            <PublicIcon name="award" className="h-3 w-3" />
            אבן דרך
          </span>
          <h2
            id="founder-milestone-v2-title"
            className="text-2xl font-black leading-tight text-[#EEF0FF] sm:text-3xl"
          >
            <TextHighlight>{totalCount}</TextHighlight> עסקים כבר במאגר המקומי
          </h2>
          <p className="text-sm font-semibold leading-7 text-[#F5C451] sm:text-base">
            {milestoneHeadline}
          </p>
          <p className="text-sm leading-7 text-[#C8CEDA] sm:text-base">
            {milestoneBody}
          </p>
          {cohortClosed ? (
            <p className="text-xs leading-6 text-[#9DA3C8]">
              השלב הבא: הרחבת המאגר לעסקים ושירותים נוספים שבאמת רלוונטיים לתושבי באר יעקב.
            </p>
          ) : null}
          <p className="text-xs font-semibold leading-6 text-[#A5F0E1]">
            הופעה בסיסית ללא עלות + ערכת פרסום מוכנה לעסק שאושר.
          </p>
          {cohortClosed ? (
            <Link
              href="/founders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5C451] underline decoration-[rgba(245,196,81,0.32)] underline-offset-4 transition hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              צפייה בנבחרת המייסדים
              <PublicIcon name="external-link" className="h-3 w-3" />
            </Link>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 sm:min-w-[200px]">
          <div className="rounded-2xl border border-[rgba(245,196,81,0.45)] bg-[rgba(245,196,81,0.10)] p-4 text-center shadow-[0_14px_40px_rgba(245,196,81,0.08)]">
            <div className="flex items-center justify-center gap-2">
              <PublicIcon name="award" className="h-5 w-5 text-[#F5C451]" />
              <p className="text-3xl font-black leading-none text-[#F5C451]">
                {safeFounderCount}
              </p>
            </div>
            <p className="mt-2 text-[11px] font-semibold tracking-[0.14em] text-[#D8C187]">
              {cohortClosed ? "מחזור ראשון · הושלם" : "נבחרת המייסדים הראשונה"}
            </p>
          </div>

          <HomeSubmitBusinessLink
            href="/join?submitter=business&source=founder-progress-v2"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-4 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
          >
            <PublicIcon name="plus-circle" className="h-4 w-4" />
            הוספת עסק למאגר
          </HomeSubmitBusinessLink>

          <HomeBusinessOwnerInviteLink
              href={buildBusinessOwnerInviteShareUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3.5 py-2 text-xs font-semibold text-[#2DD4BF] transition hover:-translate-y-0.5 hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
            <PublicIcon name="whatsapp" className="h-3.5 w-3.5" />
            שלחו את BY+ לעסק
          </HomeBusinessOwnerInviteLink>
        </div>
      </div>
    </section>
  );
}
