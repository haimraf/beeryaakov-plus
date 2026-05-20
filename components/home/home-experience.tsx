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
  "מתעדכן בהדרגה",
  "לעסקים ונותני שירותים: הופעה בסיסית ללא עלות",
];

const trustSignalIcons = ["map-pin", "shield-check", "sparkles", "plus-circle"] as const;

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
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-black text-[#0F766E] motion-safe:md:by-fade-up">
                BY+ | המדריך המקומי של באר יעקב
              </p>
              <p className="text-sm font-medium text-[#66746D] motion-safe:md:by-fade-up">
                יוזמה פרטית ועצמאית, לא שירות עירוני
              </p>
              <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight text-[#14231E] sm:text-5xl">
                <TextHighlight>התשובה המקומית ב־10 שניות</TextHighlight>
              </h1>
              <p className="max-w-xl text-base leading-8 text-[#4F5F58] sm:text-lg">
                BY+ עוזר לתושבים למצוא עסקים ונותני שירות אמיתיים בבאר יעקב ובאזורים קרובים שמשרתים את העיר, עם מידע שנבדק ידנית ומתעדכן בהדרגה.
              </p>
              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
                <a
                  href="#byplus-search"
                  className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-[#0F8F83] px-5 py-3 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#F8F1E7]"
                >
                  <PublicIcon name="search" className="h-4 w-4" />
                  <span className="me-2">חפשו עסק או שירות</span>
                </a>
                <HomeSubmitBusinessLink
                  href="/join?submitter=business&source=homepage-hero-owner"
                  className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-5 py-3 text-sm font-black text-[#1F342E] shadow-[0_12px_26px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] hover:text-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#F8F1E7]"
                >
                  <PublicIcon name="plus-circle" className="h-4 w-4" />
                  <span className="me-2">בעלי עסקים? הצטרפו ל־BY+</span>
                </HomeSubmitBusinessLink>
              </div>
              <div className="max-w-xl rounded-3xl border motion-safe:md:by-fade-up-3 border-[#DDE9DF] bg-[#FFFEFA] px-4 py-3 text-sm leading-7 text-[#4F5F58] shadow-[0_16px_34px_rgba(90,64,28,0.08)]">
                <span className="font-semibold text-[#0F766E]">
                  נבדק ידנית:
                </span>{" "}
                BY+ נבנה כדי לתת לתושבים תשובה מהירה, בלי להיראות כמו אתר עירייה ובלי לוותר על אמינות.
              </div>
            </div>

            <div className="space-y-3 rounded-3xl border motion-safe:md:by-fade-up-3 border-[#E8DDD0] bg-[#FFFEFA]/80 p-3 shadow-[0_14px_30px_rgba(90,64,28,0.07)]">
              <p className="text-xs font-semibold text-[#7D6D55]">מה חשוב לנו</p>
              <ul className="flex flex-wrap gap-2 text-sm text-[#43534C]" aria-label="עקרונות BY+">
                {trustSignals.map((signal) => (
                  <li
                    key={signal}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-3.5 py-2 shadow-[0_6px_16px_rgba(90,64,28,0.05)]"
                  >
                    <PublicIcon
                      name={getTrustSignalIcon(signal)}
                      className="h-3.5 w-3.5 text-[#0F8F83]"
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
        className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 lg:py-10"
      >
        <div className="rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-6 shadow-[0_18px_45px_rgba(90,64,28,0.08)] sm:p-7">
          <div className="space-y-3">
            <p className="text-xs font-bold text-[#0F766E]">
              למה BY+?
            </p>
            <h2
              id="value-prop-title"
              className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
            >
              מחפשים עסק, שירות או בעל מקצוע בבאר יעקב והסביבה?
            </h2>
            <p className="text-base leading-7 text-[#33433D] sm:text-lg">
              פה תמצאו את התשובה: מסודרת, מאומתת, במקום אחד.
            </p>
            <p className="text-sm leading-7 text-[#5C6B64] sm:text-base">
              יש מקומות שטובים לשיחה של הרגע. BY+ נבנה בשביל התשובה שנשארת:
              כרטיסים מסודרים, מידע שנבדק ידנית, וחיפוש שאפשר לחזור אליו גם מחר.
            </p>
          </div>
          <ul
            aria-label="המאפיינים של המדריך"
            className="mt-5 flex flex-wrap gap-2 border-t border-[#EEE5D8] pt-4 text-xs font-semibold"
          >
            <li className="rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-3 py-1.5 text-[#0F766E]">
              מסודר לפי קטגוריות
            </li>
            <li className="rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-3 py-1.5 text-[#0F766E]">
              נבדק ידנית
            </li>
            <li className="rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-3 py-1.5 text-[#0F766E]">
              מתאים גם לנותני שירות שמשרתים את העיר
            </li>
          </ul>
        </div>
      </section>
  ); }
function CategorySection({ visibleCategories }: { visibleCategories: VisibleCategory[] }) { if (visibleCategories.length === 0) return null; return (
          <section className="space-y-5 rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_16px_38px_rgba(90,64,28,0.07)]" aria-labelledby="categories-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#0F766E]">קטגוריות לתושבים</p>
                <h2
                  id="categories-title"
                  className="text-xl font-black text-[#14231E]"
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
                    className={`group rounded-2xl border px-3 py-2.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] ${isActive
                      ? "border-[#0F8F83] bg-[#ECFBF8] text-[#14231E]"
                      : "border-[#E8DDD0] bg-[#FBF7EF] text-[#4F5F58] hover:border-[#0F8F83] hover:bg-[#F5FBF7] hover:text-[#14231E]"
                      }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span className="flex items-center gap-1.5 text-[11px] text-[#7D6D55] transition group-hover:text-[#0F766E]">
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
                <p className="text-sm font-semibold text-[#0F766E]">
                  עדכונים חיים
                </p>
                <h2
                  id="new-this-week-title"
                  className="text-xl font-black text-[#14231E]"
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
          className="grid gap-4 rounded-[1.75rem] border border-[#D9CDBB] bg-[#FFF7EA] p-5 shadow-[0_16px_38px_rgba(90,64,28,0.08)] sm:grid-cols-[1fr_auto] sm:items-center"
          aria-labelledby="send-owner-title"
        >
          <div className="space-y-1">
            <h2
              id="send-owner-title"
              className="text-xl font-black text-[#14231E]"
            >
              יש לכם עסק שמשרת את באר יעקב?
            </h2>
            <p className="text-sm leading-7 text-[#4F5F58]">
              הופעה בסיסית ב־BY+ היא בחינם, בכפוף לבדיקה ידנית והתאמה למאגר.
            </p>
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-3 py-1.5 text-xs font-bold text-[#0F766E]">
              <PublicIcon name="sparkles" className="h-3.5 w-3.5" />
              מתאים לעסקים מקומיים ולנותני שירות שמשרתים את תושבי באר יעקב.
            </p>
          </div>
          <HomeSubmitBusinessLink
              href="/join?submitter=business&source=homepage-owner-strip"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-2xl bg-[#0F8F83] px-5 py-3 text-sm font-black text-white shadow-[0_12px_28px_rgba(15,143,131,0.20)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF7EA] sm:w-auto"
            >
            הצטרפו ל־BY+
          </HomeSubmitBusinessLink>
        </section>
  ); }
function RecentBusinessesSection({ featuredBusiness, supportingBusinesses, sortedPublishedBusinesses, recentBusinesses }: { featuredBusiness: BusinessRow | null; supportingBusinesses: BusinessRow[]; sortedPublishedBusinesses: BusinessRow[]; recentBusinesses: BusinessRow[]; }) { return (
          <section
            className="space-y-4"
            aria-labelledby="recent-businesses-title"
          >
            <p className="text-sm font-semibold text-[#0F766E]">המאגר לתושבי באר יעקב</p>
            <h2
              id="recent-businesses-title"
              className="text-xl font-black text-[#14231E]"
            >
              עסקים ונותני שירות שכבר נמצאים ב־BY+
            </h2>
            <p className="text-sm leading-7 text-[#5C6B64]">
              טעימה מהמאגר, כולל עסקים מבאר יעקב ונותני שירות מאזורים קרובים שמשרתים את תושבי העיר. לרשימה המלאה לחצו על{" "}
              <Link
                href="/businesses"
                className="font-bold text-[#0F766E] underline decoration-[#9BD8CE] underline-offset-4 transition hover:text-[#0B4F49] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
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
                    <p className="text-xs font-semibold text-[#7D6D55]">עוד כרטיסים שנבדקו ידנית</p>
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
                      className="inline-flex rounded-2xl border border-[#DDE9DF] bg-[#FFFEFA] px-4 py-2.5 text-sm font-bold text-[#0F766E] shadow-[0_10px_24px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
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
          className="grid gap-5 rounded-[1.75rem] border border-[#DDE9DF] bg-[#FFFEFA] p-6 shadow-[0_16px_38px_rgba(90,64,28,0.07)] sm:grid-cols-[1fr_auto] sm:items-center"
          aria-labelledby="join-title"
        >
          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#0F766E]">
              הצטרפות ל־BY+
            </p>
            <h2
              id="join-title"
              className="text-2xl font-black leading-tight text-[#14231E]"
            >
              מכירים עסק, בעל מקצוע או נותן שירות שמשרת את באר יעקב?
            </h2>
            <p className="max-w-2xl text-sm leading-7 text-[#5C6B64] sm:text-base">
              המליצו או הגישו עסק, בעל מקצוע או נותן שירות לבדיקה. ההופעה הבסיסית בחינם,
              וכל פרט נבדק ידנית לפני פרסום.
            </p>
            <Link
              href="/tools"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-3 py-1.5 text-xs font-semibold text-[#0F766E] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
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
                className="font-semibold text-[#4F5F58] underline decoration-[#D9CDBB] underline-offset-4 transition hover:text-[#0F766E]"
              >
                איך זה עובד?
              </Link>
              <Link
                href="/about"
                className="font-semibold text-[#4F5F58] underline decoration-[#D9CDBB] underline-offset-4 transition hover:text-[#0F766E]"
              >
                על המיזם
              </Link>
              <Link
                href="/join?source=health-fitness-invite"
                className="font-semibold text-[#4F5F58] underline decoration-[#D9CDBB] underline-offset-4 transition hover:text-[#0F766E]"
              >
                כושר ותנועה
              </Link>
            </div>
          </div>

          <HomeSubmitBusinessLink
            href="/join?source=homepage-cta"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-2xl bg-[#0F8F83] px-5 py-2.5 text-sm font-black text-white shadow-[0_12px_28px_rgba(15,143,131,0.20)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] active:scale-95 sm:w-auto"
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
      className="border-y border-[#EEE5D8] bg-[#F4EFE6] px-4 py-8 transition-colors sm:px-8"
      aria-labelledby="local-pulse-title"
    >
      <div className="mx-auto w-full max-w-6xl space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#0F766E]">
            הדופק המקומי
          </p>
          <h2
            id="local-pulse-title"
            className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
          >
            הדופק המקומי של BY+
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-[#5C6B64] sm:text-base">
            מה חדש, מה חסר, ומה כדאי לשלוח לעסק או לנותן השירות הבא, בלי רעש ובלי לחפש מחדש כל פעם.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <article className="flex h-full flex-col justify-between gap-3 rounded-3xl border border-[#E8DDD0] bg-[#FFFEFA] p-4 shadow-[0_14px_32px_rgba(90,64,28,0.07)]">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2.5 py-1 text-[11px] font-bold text-[#0F766E]">
                <PublicIcon name="layout-grid" className="h-3 w-3" />
                המאגר
              </span>
              <h3 className="text-base font-black leading-6 text-[#14231E]">
                {totalCount} עסקים ונותני שירותים כבר במאגר
              </h3>
              <p className="text-xs leading-6 text-[#5C6B64]">
                מאגר מקומי שנבנה ידנית, כרטיס אחרי כרטיס, כדי שתושבים ימצאו תשובה מהר.
              </p>
            </div>
            <Link
              href="/businesses"
              className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[#DDE9DF] bg-[#F5FBF7] px-3 py-1.5 text-xs font-bold text-[#0F766E] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
            >
              <PublicIcon name="search" className="h-3.5 w-3.5" />
              לכל העסקים
            </Link>
          </article>

          <article className="flex h-full flex-col justify-between gap-3 rounded-3xl border border-[#E8DDD0] bg-[#FFFEFA] p-4 shadow-[0_14px_32px_rgba(90,64,28,0.07)]">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2.5 py-1 text-[11px] font-bold text-[#0F766E]">
                <PublicIcon name="search" className="h-3 w-3" />
                חסר במאגר?
              </span>
              <h3 className="text-base font-black leading-6 text-[#14231E]">
                חסר במאגר?
              </h3>
              <p className="text-xs leading-6 text-[#5C6B64]">
                חיפשתם עסק, נותן שירות או בעל מקצוע ולא מצאתם? שלחו לנו שם, תחום או קישור ונבדוק ידנית.
              </p>
            </div>
            <HomeSubmitBusinessLink
              href="/join?source=local-pulse-missing"
              className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[#DDE9DF] bg-[#F5FBF7] px-3 py-1.5 text-xs font-bold text-[#0F766E] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
            >
              <PublicIcon name="send" className="h-3.5 w-3.5" />
              דווחו מה חסר
            </HomeSubmitBusinessLink>
          </article>

          <article className="flex h-full flex-col justify-between gap-3 rounded-3xl border border-[#BFD9D1] bg-[#F5FBF7] p-4 shadow-[0_14px_32px_rgba(90,64,28,0.07)]">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFD9D1] bg-[#E8F8F4] px-2.5 py-1 text-[11px] font-bold text-[#0F766E]">
                <PublicIcon name="send" className="h-3 w-3" />
                מכירים עסק או נותן שירות טוב?
              </span>
              <h3 className="text-base font-black leading-6 text-[#14231E]">
                מכירים עסק או נותן שירות טוב?
              </h3>
              <p className="text-xs leading-6 text-[#5C6B64]">
                פוסט נעלם. כרטיס BY+ נשאר. שלחו לבעל העסק או לנותן השירות הצטרפות בסיסית בחינם.
              </p>
            </div>
            <HomeBusinessOwnerInviteLink
              href={buildBusinessOwnerInviteShareUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-[#0F8F83] px-3 py-1.5 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#F5FBF7]"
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
      className="group block h-full rounded-3xl border border-[#E8DDD0] bg-[#FFFEFA] p-4 shadow-[0_12px_30px_rgba(90,64,28,0.07)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-bold text-[#0F766E]">
            {business.category}
          </p>
          <h3 className="break-words text-base font-black leading-7 text-[#14231E] transition group-hover:text-[#0F766E]">
            {business.name}
          </h3>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[rgba(45,212,191,0.35)] bg-[radial-gradient(circle_at_30%_20%,rgba(45,212,191,0.22),rgba(79,111,232,0.12))] px-2.5 py-1 text-xs font-semibold text-[#2DD4BF]">
          <PublicIcon name="sparkles" className="h-3 w-3" />
          חדש
        </span>
      </div>
      <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#5C6B64]">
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
    ? `${safeFounderCount} עסקים ראשונים כבר בפנים`
    : "נבחרת המייסדים נבנית עכשיו";
  const milestoneBody = cohortClosed
    ? "נבחרת המייסדים הושלמה, המאגר ממשיך להתרחב. ההצטרפות לעסקים נוספים פתוחה בכפוף לבדיקה ידנית והתאמה למאגר."
    : "המאגר המקומי ממשיך לקבל עסקים ונותני שירותים מתאימים לאחר בדיקה ידנית.";

  return (
    <section
      aria-labelledby="founder-milestone-v2-title"
      className="relative overflow-hidden rounded-[1.75rem] border border-[#E8D6A8] bg-[#FFF8E8] p-5 shadow-[0_18px_42px_rgba(90,64,28,0.09)] sm:p-6"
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
            className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
          >
            <TextHighlight>{totalCount}</TextHighlight> עסקים כבר במאגר המקומי
          </h2>
          <p className="text-sm font-black leading-7 text-[#9A6504] sm:text-base">
            {milestoneHeadline}
          </p>
          <p className="text-sm leading-7 text-[#5C5140] sm:text-base">
            {milestoneBody}
          </p>
          {cohortClosed ? (
            <p className="text-xs leading-6 text-[#6B6255]">
              השלב הבא: הרחבת המאגר לעסקים ושירותים נוספים שבאמת רלוונטיים לתושבי באר יעקב.
            </p>
          ) : null}
          <p className="text-xs font-semibold leading-6 text-[#0F766E]">
            ההצטרפות לעסקים נוספים פתוחה: הופעה בסיסית ללא עלות + בדיקה ידנית לפני פרסום.
          </p>
          {cohortClosed ? (
            <Link
              href="/founders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A6504] underline decoration-[#D9B866] underline-offset-4 transition hover:text-[#6D4803] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF8E8]"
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
              {cohortClosed ? "מחזור ראשון · המאגר פתוח" : "נבחרת המייסדים הראשונה"}
            </p>
          </div>

          <HomeSubmitBusinessLink
            href="/join?submitter=business&source=founder-progress-v2"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F8F83] px-4 py-2.5 text-sm font-black text-white shadow-[0_12px_26px_rgba(15,143,131,0.18)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF8E8]"
          >
            <PublicIcon name="plus-circle" className="h-4 w-4" />
            הוספת עסק למאגר
          </HomeSubmitBusinessLink>

          <HomeBusinessOwnerInviteLink
              href={buildBusinessOwnerInviteShareUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DDE9DF] bg-[#FFFEFA] px-3.5 py-2 text-xs font-bold text-[#0F766E] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF8E8]"
            >
            <PublicIcon name="whatsapp" className="h-3.5 w-3.5" />
            שלחו את BY+ לעסק
          </HomeBusinessOwnerInviteLink>
        </div>
      </div>
    </section>
  );
}
