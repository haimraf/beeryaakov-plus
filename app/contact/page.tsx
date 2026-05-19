import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";

export const metadata: Metadata = {
  title: "יצירת קשר | BY+ באר יעקב פלוס",
  description:
    "צרו קשר עם BY+ באר יעקב פלוס: הצטרפות עסקים, עדכון פרטים, דיווח על טעות, נגישות ושיתופי פעולה מקומיים.",
  alternates: { canonical: "/contact" },
};

const WHATSAPP_URL = `https://wa.me/972505863776?text=${encodeURIComponent(
  "היי, קראתי את ההסבר באתר BY+ ויש לי שאלה נקודתית לגבי:"
)}`;

const contactTopics = [
  {
    title: "הוספת עסק / המלצה",
    text: "בעלי עסקים ותושבים יכולים לשלוח עסק לבדיקה דרך עמוד ההצטרפות.",
    href: "/join?source=contact-add-business",
    label: "מעבר לטופס ההצטרפות",
  },
  {
    title: "עדכון פרטי עסק",
    text: "שעות פעילות, טלפון, כתובת או תיאור עסק השתנו? שלחו עדכון ונבדוק.",
    href: "/join?submitter=business&source=contact-update-business",
    label: "שליחת עדכון לבדיקה",
  },
  {
    title: "איך זה עובד?",
    text: "לפני שפונים, אפשר לקרוא את ההסבר המלא על בדיקה ידנית, הופעה בסיסית ושקיפות.",
    href: "/how-it-works",
    label: "קריאת ההסבר המלא",
  },
];

const quickNotes = [
  "BY+ הוא מיזם פרטי ועצמאי, לא אתר רשמי של עיריית באר יעקב.",
  "פניות לשירותי עירייה, מפגעים, תשתיות או מוקד עירוני יש להפנות למוקד 106.",
  "עסקים לא עולים אוטומטית לאתר. כל פרט נבדק ידנית לפני פרסום.",
];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8"
      >
        <article className="space-y-7">
          <header className="overflow-hidden rounded-3xl border border-[rgba(99,108,200,0.22)] bg-[linear-gradient(155deg,rgba(20,24,43,0.92),rgba(9,12,25,0.96))] p-5 shadow-[0_22px_70px_rgba(0,0,0,0.32)] sm:p-8">
            <p className="text-sm font-semibold text-[#4F6FE8]">
              יצירת קשר
            </p>

            <h1 className="mt-3 text-3xl font-black leading-tight text-[#EEF0FF] sm:text-4xl">
              צריכים לפנות אלינו?
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-8 text-[#9DA3C8]">
              כדי לחסוך לכם זמן, רוב הדברים כבר מסודרים באתר. להוספת עסק,
              המלצה או עדכון פרטים, עדיף להתחיל מהטופס הייעודי. לשאלה נקודתית
              אחרי קריאה, אפשר לפנות בוואטסאפ.
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/join?source=contact-hero"
                className="inline-flex min-h-10 items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                הוספת עסק / המלצה
              </Link>

              <Link
                href="/how-it-works"
                className="inline-flex min-h-10 items-center justify-center rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-5 py-2.5 text-sm font-bold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                איך זה עובד?
              </Link>
            </div>
          </header>

          <section
            aria-labelledby="contact-routing"
            className="rounded-3xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#4F6FE8]">
                לאן לפנות?
              </p>
              <h2
                id="contact-routing"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                בחרו את המסלול המתאים
              </h2>
              <p className="text-sm leading-7 text-[#9DA3C8]">
                זה עוזר לנו לטפל מהר יותר בפניות, בלי שיחות הסבר מיותרות.
              </p>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {contactTopics.map((topic, index) => (
                <Link
                  key={topic.title}
                  href={topic.href}
                  className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 transition hover:-translate-y-0.5 hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
                >
                  <PublicIcon
                    name={getContactTopicIcon(index)}
                    className="mb-3 h-5 w-5 text-[#2DD4BF]"
                  />
                  <h3 className="text-base font-semibold text-[#EEF0FF]">
                    {topic.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#9DA3C8]">
                    {topic.text}
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#2DD4BF]">
                    {topic.label}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="before-contact"
            className="space-y-4 rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] p-5 sm:p-6"
          >
            <h2
              id="before-contact"
              className="text-2xl font-semibold leading-tight text-[#FBBF24]"
            >
              לפני שפונים
            </h2>

            <ul className="space-y-3 text-sm leading-7 text-[#EEF0FF]">
              {quickNotes.map((note) => (
                <li key={note} className="flex gap-3">
                  <PublicIcon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
                  <span className="text-[#C8D0F2]">{note}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="whatsapp-contact"
            className="grid gap-4 rounded-3xl border border-[rgba(45,212,191,0.24)] bg-[linear-gradient(140deg,rgba(45,212,191,0.08),rgba(79,111,232,0.08))] p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#2DD4BF]">
                עדיין צריכים לדבר?
              </p>
              <h2
                id="whatsapp-contact"
                className="text-2xl font-black leading-tight text-[#EEF0FF]"
              >
                שלחו שאלה נקודתית
              </h2>
              <p className="text-sm leading-7 text-[#9DA3C8]">
                מתאים לשאלה קצרה אחרי שקראתם את ההסבר באתר. להוספת עסק או
                עדכון פרטים, השתמשו בטופס ההצטרפות.
              </p>
            </div>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-5 py-2.5 text-sm font-black text-[#2DD4BF] transition hover:-translate-y-0.5 hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              שאלה נקודתית בוואטסאפ
            </a>
          </section>
        </article>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}

function getContactTopicIcon(index: number) {
  if (index === 0) {
    return "plus-circle";
  }
  if (index === 1) {
    return "clock";
  }
  return "help-circle";
}
