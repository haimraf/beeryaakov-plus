"use client";

import { createClient } from "@supabase/supabase-js";
import { FormEvent, useState } from "react";

import SearchForm from "@/components/home/search-form";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import {
  businesses,
  filterBusinesses,
  getCategoriesWithBusinesses,
  getOpenBusinesses,
} from "@/lib/mock-data";

type JoinFormState = {
  name: string;
  contact_info: string;
  request_details: string;
  type: "resident" | "business";
};

const initialJoinFormState: JoinFormState = {
  name: "",
  contact_info: "",
  request_details: "",
  type: "resident",
};

const trustSignals = ["יוזמה פרטית ועצמאית", "בדיקה ואישור לפני פרסום", "המאגר נפתח בהדרגה"];

const howItWorksSteps = [
  {
    title: "משאירים פרטים",
    text: "עסק או תושב שולחים פרטים דרך הטופס.",
  },
  {
    title: "בודקים ידנית",
    text: "מוודאים שהמידע אמיתי, ברור ורלוונטי לבאר יעקב.",
  },
  {
    title: "עולים בהדרגה",
    text: "עסקים מאושרים יופיעו באתר לפי קטגוריות, שעות פעילות ופרטי קשר.",
  },
];

export default function HomePage() {
  const hasLeadCaptureConfig = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [formData, setFormData] = useState<JoinFormState>(initialJoinFormState);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [joinNotice, setJoinNotice] = useState<string | null>(null);

  const visibleCategories = getCategoriesWithBusinesses();
  const openBusinesses = getOpenBusinesses().slice(0, 3);
  const hasVerifiedBusinesses = businesses.length > 0;
  const hasActiveFilters =
    query.trim().length > 0 || selectedCategory !== "" || openNowOnly;
  const selectedCategoryLabel = visibleCategories.find(
    (category) => category.slug === selectedCategory
  )?.label;
  const filteredBusinesses = filterBusinesses(businesses, {
    query,
    selectedCategory,
    openNowOnly,
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setJoinNotice(null);

    try {
      if (!hasLeadCaptureConfig) {
        setJoinNotice("תודה, קיבלנו את הפרטים ונחזור אליכם לקראת ההשקה.");
        return;
      }

      const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
      const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

      const cleanUrl =
        rawUrl.match(/https:\/\/[a-zA-Z0-9-]+\.supabase\.co/)?.[0] || rawUrl.trim();
      const cleanKey = rawKey.trim();

      if (!cleanUrl || !cleanKey) {
        throw new Error("משתני הסביבה לא הוגדרו נכון.");
      }

      const supabase = createClient(cleanUrl, cleanKey);
      const contactInfo = [
        formData.contact_info,
        formData.request_details ? `בקשה / המלצה: ${formData.request_details}` : "",
      ]
        .filter(Boolean)
        .join("\n\n");
      const { error } = await supabase.from("leads").insert([
        {
          name: formData.name,
          contact_info: contactInfo,
          type: formData.type,
        },
      ]);

      if (error) {
        throw error;
      }

      setSubmitted(true);
      setFormData(initialJoinFormState);
    } catch (error) {
      console.error("Submission Error:", error);
      const message =
        error instanceof Error ? error.message : "אירעה שגיאה בשליחת הפרטים.";
      setJoinNotice(`שגיאה: ${message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />

      <main id="main-content" className="min-h-screen">
        <section className="border-b border-[rgba(99,108,200,0.15)] bg-[#111220]">
          <div className="mx-auto grid w-full max-w-6xl gap-7 px-4 py-8 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-12">
            <div className="space-y-5">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#4F6FE8]">
                  BY+ | באר יעקב פלוס
                </p>
                <p className="text-sm font-medium text-[#9DA3C8]">
                  יוזמה פרטית ועצמאית, לא אתר עירייה רשמי
                </p>
                <h1 className="max-w-2xl text-4xl font-semibold leading-tight text-[#EEF0FF] sm:text-5xl">
                  המדריך המקומי של באר יעקב.
                </h1>
                <p className="max-w-xl text-base leading-7 text-[#9DA3C8] sm:text-lg">
                  המטרה: למצוא עסק, שירות או בעל מקצוע בעיר תוך 10 שניות.
                </p>
                <p className="max-w-xl rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-sm leading-7 text-[#FBBF24]">
                  המאגר נפתח בהדרגה. עסקים יוצגו באתר רק לאחר בדיקה ואישור.
                </p>
              </div>

              <ul className="flex flex-wrap gap-2 text-sm text-[#9DA3C8]" aria-label="עקרונות BY+">
                {trustSignals.map((signal) => (
                  <li
                    key={signal}
                    className="rounded-full border border-[rgba(99,108,200,0.2)] bg-[#161728] px-3 py-1.5"
                  >
                    {signal}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[rgba(99,108,200,0.25)] bg-[#161728] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.4)]">
              <SearchForm
                query={query}
                selectedCategoryLabel={selectedCategoryLabel}
                openNowOnly={openNowOnly}
                resultCount={filteredBusinesses.length}
                showOpenNowFilter={hasVerifiedBusinesses}
                onQueryChange={setQuery}
                onOpenNowOnlyChange={setOpenNowOnly}
                onClearFilters={() => {
                  setQuery("");
                  setSelectedCategory("");
                  setOpenNowOnly(false);
                }}
              />
            </div>
          </div>
        </section>

        <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-8 lg:py-10">
          {visibleCategories.length > 0 ? (
            <section className="space-y-3" aria-labelledby="categories-title">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-[#4F6FE8]">קטגוריות בעיר</p>
                  <h2 id="categories-title" className="text-xl font-semibold text-[#EEF0FF]">
                    מה מחפשים היום?
                  </h2>
                </div>

                {selectedCategory ? (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("")}
                    className="rounded-full px-3 py-2 text-sm font-medium text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
                  >
                    כל הקטגוריות
                  </button>
                ) : null}
              </div>
            </section>
          ) : null}

          {openBusinesses.length > 0 ? (
            <section className="space-y-3" aria-labelledby="open-now-title">
              <p className="text-sm font-semibold text-[#4F6FE8]">פתוחים עכשיו</p>
              <h2 id="open-now-title" className="text-xl font-semibold text-[#EEF0FF]">
                פתוחים עכשיו וזמינים לתת שירות
              </h2>
            </section>
          ) : null}

          {hasActiveFilters ? (
            <section className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] px-5 py-7 text-center shadow-[0_14px_40px_rgba(0,0,0,0.2)]">
              <div className="mx-auto max-w-xl space-y-3">
                <p className="text-sm font-semibold text-[#4F6FE8]">המאגר נפתח בהדרגה</p>
                <h2 className="text-xl font-semibold text-[#EEF0FF]">
                  עוד לא מצאנו התאמה
                </h2>
                <p className="text-base leading-7 text-[#9DA3C8]">
                  לא מצאתם את העסק? שלחו לו קישור כדי שיופיע כאן
                </p>
                <a
                  href="#join-byplus"
                  className="inline-flex rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
                >
                  שלחו המלצה
                </a>
              </div>
            </section>
          ) : null}

          {!hasVerifiedBusinesses && !hasActiveFilters ? (
            <>
              <section className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)]" aria-labelledby="founder-offer-title">
                <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-[#4F6FE8]">הצעת השקה לעסקים</p>
                    <h2 id="founder-offer-title" className="text-2xl font-semibold leading-tight text-[#EEF0FF]">
                      50 העסקים הראשונים נכנסים לפני כולם 🚀
                    </h2>
                  </div>
                  <div className="space-y-3 text-base leading-7 text-[#9DA3C8]">
                    <p>
                      בשלב ההצטרפות המוקדמת, 50 העסקים הראשונים מבאר יעקב יקבלו
                      תג “מצטרף ראשון”, עדיפות בהופעה בתקופת ההשקה, ואפשרות
                      להוסיף הטבת פתיחה לתושבים.
                    </p>
                    <p className="rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-sm leading-7 text-[#FBBF24]">
                      הפרסום באתר יתבצע רק לאחר בדיקה ואישור.
                    </p>
                  </div>
                </div>
              </section>

              <section
                id="how-it-works"
                className="space-y-4 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)]"
                aria-labelledby="how-it-works-title"
              >
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-[#4F6FE8]">תהליך ההצטרפות</p>
                  <h2 id="how-it-works-title" className="text-2xl font-semibold leading-tight text-[#EEF0FF]">
                    איך זה עובד?
                  </h2>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  {howItWorksSteps.map((step, index) => (
                    <article
                      key={step.title}
                      className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4"
                    >
                      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(79,111,232,0.16)] text-sm font-semibold text-[#EEF0FF]">
                        {index + 1}
                      </div>
                      <h3 className="text-lg font-semibold text-[#EEF0FF]">{step.title}</h3>
                      <p className="mt-2 text-sm leading-7 text-[#9DA3C8]">{step.text}</p>
                    </article>
                  ))}
                </div>
              </section>
            </>
          ) : null}

          <section
            id="join-byplus"
            className="grid gap-6 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] px-4 py-6 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:px-6 lg:grid-cols-[0.9fr_1.1fr]"
            aria-labelledby="join-title"
          >
            <div className="space-y-5">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#4F6FE8]">
                  שלב הצטרפות מוקדמת
                </p>
                <h2 id="join-title" className="text-2xl font-semibold leading-tight text-[#EEF0FF]">
                  בעלי עסק בבאר יעקב?
                </h2>
                <p className="text-base leading-7 text-[#9DA3C8]">
                  השאירו פרטים והיכנסו לרשימת ההצטרפות המוקדמת של BY+.
                </p>
              </div>

              <div className="space-y-2 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 text-sm leading-7 text-[#9DA3C8]">
                <p className="font-semibold text-[#EEF0FF]">תושבים?</p>
                <p>
                  ספרו לנו איזה עסק, שירות או בעל מקצוע חסר לכם בעיר — וננסה
                  להכניס אותו למאגר.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4">
              {!submitted ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-[#EEF0FF]" htmlFor="join-type">
                      איך נגדיר אתכם?
                    </label>
                    <select
                      id="join-type"
                      className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      value={formData.type}
                      onChange={(event) =>
                        setFormData((currentFormData) => ({
                          ...currentFormData,
                          type: event.target.value as JoinFormState["type"],
                        }))
                      }
                    >
                      <option value="resident">תושב/ת</option>
                      <option value="business">בעל/ת עסק</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-[#EEF0FF]" htmlFor="join-name">
                      שם מלא / שם העסק
                    </label>
                    <input
                      id="join-name"
                      required
                      type="text"
                      value={formData.name}
                      onChange={(event) =>
                        setFormData((currentFormData) => ({
                          ...currentFormData,
                          name: event.target.value,
                        }))
                      }
                      placeholder="שם מלא או שם העסק"
                      className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-[#EEF0FF]" htmlFor="join-contact">
                      איך חוזרים אליכם?
                    </label>
                    <input
                      id="join-contact"
                      required
                      type="text"
                      value={formData.contact_info}
                      onChange={(event) =>
                        setFormData((currentFormData) => ({
                          ...currentFormData,
                          contact_info: event.target.value,
                        }))
                      }
                      placeholder="טלפון / וואטסאפ / אימייל"
                      className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-[#EEF0FF]" htmlFor="join-request">
                      איזה עסק או שירות תרצו להוסיף?
                    </label>
                    <textarea
                      id="join-request"
                      required
                      value={formData.request_details}
                      onChange={(event) =>
                        setFormData((currentFormData) => ({
                          ...currentFormData,
                          request_details: event.target.value,
                        }))
                      }
                      placeholder="לדוגמה: מספרה, טכנאי מזגנים, חוג ילדים או העסק שלכם"
                      className="min-h-28 w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {loading ? "שולחים פרטים..." : "שלחו פרטים"}
                  </button>

                  {joinNotice ? (
                    <p className="rounded-2xl border border-[rgba(45,212,191,0.3)] bg-[rgba(45,212,191,0.08)] px-4 py-3 text-sm leading-7 text-[#2DD4BF]">
                      {joinNotice}
                    </p>
                  ) : null}
                </form>
              ) : (
                <div className="space-y-4 py-6 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#2DD4BF] bg-[rgba(45,212,191,0.12)] text-3xl text-[#2DD4BF]">
                    ✓
                  </div>
                  <h3 className="text-2xl font-semibold text-[#EEF0FF]">
                    הפרטים נשמרו, תודה
                  </h3>
                  <p className="text-base leading-7 text-[#9DA3C8]">
                    קיבלנו את הפרטים ונחזור אליכם לקראת ההשקה.
                  </p>
                </div>
              )}
            </div>
          </section>
        </section>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
