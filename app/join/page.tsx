import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import JoinForm from "@/components/join/join-form";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { fetchPublishedBusinesses } from "@/lib/businesses";
import { SITE_URL } from "@/lib/share-links";
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo/json-ld";

export const metadata: Metadata = {
    title: "הוספת עסק ל־BY+ | באר יעקב פלוס",
    description:
        "מחזור המייסדים הראשון הושלם. המאגר המקומי פתוח עכשיו לעסקים ונותני שירותים נוספים שמתאימים לתושבי באר יעקב, לאחר בדיקה ידנית.",
    alternates: {
        canonical: `${SITE_URL}/join`,
    },
};

export default async function JoinPage() {
    const publishedBusinesses = await fetchPublishedBusinesses();
    const breadcrumbJsonLd = buildBreadcrumbJsonLd([
        { name: "בית", url: "/" },
        { name: "הצטרפות למיזם", url: "/join" },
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

                className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-8"
            >
                <div className="mb-6 flex flex-wrap items-center gap-3 text-sm">
                    <Link
                        href="/"
                        className="font-semibold text-[#0F8F83] underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#0B766D]"
                    >
                        חזרה לעמוד הבית
                    </Link>
                    <span aria-hidden="true" className="text-[#A89E8E]">·</span>
                    <Link
                        href="/for-businesses"
                        className="font-semibold text-[#0F8F83] underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#0B766D]"
                    >
                        מה מקבל בעל עסק?
                    </Link>
                </div>

                <section className="by-card by-card--raised relative mb-8 overflow-hidden rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-6 shadow-[0_22px_55px_rgba(90,64,28,0.10)] sm:p-8">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 -left-12 h-48 w-48 rounded-full bg-[#0F8F83]/10 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-20 -right-10 h-56 w-56 rounded-full bg-[#F5C451]/15 blur-3xl"
                    />

                    <div className="relative space-y-4">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#E8D6A8] bg-[#FFF8E8] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#9A6504]">
                            BY+ · באר יעקב פלוס
                        </span>

                        <h1 className="text-3xl font-black leading-tight text-[#14231E] sm:text-5xl">
                            הוספת עסק ל־BY+
                        </h1>

                        <p className="max-w-2xl text-base leading-8 text-[#4F5F58] sm:text-lg">
                            מחזור המייסדים הראשון הושלם. המאגר המקומי פתוח עכשיו לעסקים ונותני שירותים נוספים שמתאימים לתושבי באר יעקב, לאחר{" "}
                            <TextHighlight>בדיקה ידנית</TextHighlight>.
                        </p>
                        <p className="max-w-2xl text-sm leading-7 text-[#5C6B64]">
                            אפשר להגיש עסק, בעל מקצוע או נותן שירות שמתאים לתושבי באר יעקב והסביבה. ההופעה הבסיסית ללא עלות, וכל פרסום עובר בדיקה ידנית לפני שהוא עולה לאתר.
                        </p>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="flex items-start gap-3 rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] px-4 py-3 shadow-[0_10px_24px_rgba(15,143,131,0.08)]">
                                <PublicIcon name="gift" className="mt-1 h-5 w-5 shrink-0 text-[#0F8F83]" />
                                <div>
                                    <p className="text-sm font-black text-[#0F766E] sm:text-base">
                                        הופעה בסיסית ללא עלות
                                    </p>
                                    <p className="mt-1 text-sm leading-7 text-[#43534C]">
                                        בלי דמי הצטרפות. בלי מנוי. כל פרסום עובר בדיקה ידנית לפני שהוא עולה לאתר.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 rounded-2xl border border-[#E8D6A8] bg-[#FFF8E8] px-4 py-3 shadow-[0_10px_24px_rgba(154,101,4,0.07)]">
                                <PublicIcon name="send" className="mt-1 h-5 w-5 shrink-0 text-[#9A6504]" />
                                <div>
                                    <p className="text-sm font-black text-[#7A4F03] sm:text-base">
                                        כולל ערכת פרסום לעסק או לנותן השירות
                                    </p>
                                    <p className="mt-1 text-sm leading-7 text-[#43534C]">
                                        עסק שאושר ומקבל כרטיס באתר מקבל גם טקסטים ונכסי שיתוף מוכנים כדי לפרסם את הכרטיס ללקוחות ולקבוצות.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <ul
                            aria-label="דוגמאות לעסקים ושירותים שאפשר להגיש"
                            className="flex flex-wrap gap-2 pt-1 text-xs font-semibold"
                        >
                            <li className="rounded-full border border-[#BCE0D2] bg-[#F5FBF7] px-3 py-1.5 text-[#0F766E]">
                                עסקים מקומיים ונותני שירותים
                            </li>
                            <li className="rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-[#43534C]">
                                כושר, אוכל, טיפוח, ילדים, אירועים ועוד
                            </li>
                            <li className="rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-[#43534C]">
                                בעלי מקצוע, סטודיו, קליניקות ושירות עד הבית
                            </li>
                            <li className="rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-[#43534C]">
                                מתאים לעסקים ולנותני שירות בבאר יעקב והסביבה
                            </li>
                        </ul>
                    </div>
                </section>

                <JoinForm publishedBusinesses={publishedBusinesses} />
            </main>

            <SiteFooter />
            <PrivacyBanner />
        </div>
    );
}
