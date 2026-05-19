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

    return (
        <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
            <SiteHeader />

            <main
                id="main-content"
                className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-8"
            >
                <div className="mb-6">
                    <Link
                        href="/"
                        className="text-sm font-semibold text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF]"
                    >
                        חזרה לעמוד הבית
                    </Link>
                </div>

                <section className="mb-8 rounded-3xl border border-[rgba(45,212,191,0.32)] bg-[linear-gradient(150deg,rgba(13,22,43,0.86),rgba(20,30,58,0.7),rgba(9,13,31,0.92))] p-6 shadow-[0_18px_55px_rgba(4,8,24,0.42)] sm:p-8">
                    <p className="text-sm font-bold text-[#2DD4BF]">
                        BY+ | באר יעקב פלוס
                    </p>
                    <h1 className="mt-3 text-3xl font-black leading-tight text-[#EEF0FF] sm:text-5xl">
                        הוספת עסק ל־BY+
                    </h1>
                    <p className="mt-4 max-w-2xl text-base leading-8 text-[#C8D0F2] sm:text-lg">
                        מחזור המייסדים הראשון הושלם. המאגר המקומי פתוח עכשיו לעסקים ונותני שירותים נוספים שמתאימים לתושבי באר יעקב, לאחר בדיקה ידנית.
                    </p>
                    <p className="mt-3 max-w-2xl text-sm leading-7 text-[#9DA3C8] sm:text-base">
                        אפשר להגיש עסק, בעל מקצוע או נותן שירות שמתאים לתושבי באר יעקב והסביבה. ההופעה הבסיסית ללא עלות, וכל פרסום עובר בדיקה ידנית לפני שהוא עולה לאתר.
                    </p>
                    <div className="mt-5 flex max-w-2xl items-start gap-3 rounded-2xl border border-[rgba(45,212,191,0.3)] bg-[rgba(45,212,191,0.08)] px-4 py-3 shadow-[0_12px_32px_rgba(4,8,24,0.24)]">
                        <PublicIcon name="gift" className="mt-1 h-5 w-5 shrink-0 text-[#5EEAD4]" />
                        <div>
                        <p className="text-sm font-black text-[#5EEAD4] sm:text-base">
                            <TextHighlight tone="gold">הופעה בסיסית ללא עלות</TextHighlight>
                        </p>
                        <p className="mt-1 text-sm leading-7 text-[#C8D0F2]">
                            בלי דמי הצטרפות. בלי מנוי. כל פרסום עובר בדיקה ידנית לפני שהוא עולה לאתר.
                        </p>
                        </div>
                    </div>
                    <div className="mt-3 flex max-w-2xl items-start gap-3 rounded-2xl border border-[rgba(126,139,230,0.24)] bg-white/[0.04] px-4 py-3 shadow-[0_12px_32px_rgba(4,8,24,0.2)]">
                        <PublicIcon name="send" className="mt-1 h-5 w-5 shrink-0 text-[#9AA9FF]" />
                        <div>
                        <p className="text-sm font-black text-[#EEF0FF] sm:text-base">
                            כולל ערכת פרסום לעסק או לנותן השירות
                        </p>
                        <p className="mt-1 text-sm leading-7 text-[#C8D0F2]">
                            עסק שאושר ומקבל כרטיס באתר מקבל גם טקסטים ונכסי שיתוף מוכנים כדי לפרסם את הכרטיס ללקוחות ולקבוצות.
                        </p>
                        </div>
                    </div>
                    <ul
                        aria-label="דוגמאות לעסקים ושירותים שאפשר להגיש"
                        className="mt-5 flex max-w-3xl flex-wrap gap-2 text-xs font-semibold text-[#C8D0F2]"
                    >
                        <li className="rounded-full border border-[rgba(45,212,191,0.26)] bg-[rgba(45,212,191,0.07)] px-3 py-1.5 text-[#5EEAD4]">
                            עסקים מקומיים ונותני שירותים
                        </li>
                        <li className="rounded-full border border-[rgba(126,139,230,0.22)] bg-white/[0.04] px-3 py-1.5">
                            כושר, אוכל, טיפוח, ילדים, אירועים ועוד
                        </li>
                        <li className="rounded-full border border-[rgba(126,139,230,0.22)] bg-white/[0.04] px-3 py-1.5">
                            בעלי מקצוע, סטודיו, קליניקות ושירות עד הבית
                        </li>
                        <li className="rounded-full border border-[rgba(126,139,230,0.22)] bg-white/[0.04] px-3 py-1.5">
                            מתאים לעסקים ולנותני שירות בבאר יעקב והסביבה
                        </li>
                    </ul>
                </section>

                <JoinForm publishedBusinesses={publishedBusinesses} />
            </main>

            <SiteFooter />
            <PrivacyBanner />
        </div>
    );
}
