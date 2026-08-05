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
    <div className="min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8"
      >
        <article className="space-y-7">
          <header className="by-card by-card--raised relative overflow-hidden rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-6 shadow-[0_22px_55px_rgba(90,64,28,0.10)] sm:p-8">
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
                BY+ · יצירת קשר
              </span>

              <h1 className="text-3xl font-black leading-tight text-[#14231E] sm:text-4xl">
                צריכים לפנות אלינו?
              </h1>

              <p className="max-w-2xl text-base leading-8 text-[#4F5F58]">
                כדי לחסוך לכם זמן, רוב הדברים כבר מסודרים באתר. להוספת עסק,
                המלצה או עדכון פרטים, עדיף להתחיל מהטופס הייעודי. לשאלה נקודתית
                אחרי קריאה, אפשר לפנות בוואטסאפ.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
                <Link
                  href="/join?source=contact-hero"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-2.5 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
                >
                  <PublicIcon name="plus-circle" className="h-4 w-4" />
                  הוספת עסק / המלצה
                </Link>

                <Link
                  href="/how-it-works"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-5 py-2.5 text-sm font-bold text-[#14231E] shadow-[0_12px_26px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
                >
                  <PublicIcon name="info" className="h-4 w-4 text-[#0F8F83]" />
                  איך זה עובד?
                </Link>
              </div>
            </div>
          </header>

          <section
            aria-labelledby="contact-routing"
            className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">לאן לפנות?</p>
              <h2
                id="contact-routing"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                בחרו את המסלול המתאים
              </h2>
              <p className="text-sm leading-7 text-[#4F5F58]">
                זה עוזר לנו לטפל מהר יותר בפניות, בלי שיחות הסבר מיותרות.
              </p>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {contactTopics.map((topic, index) => (
                <Link
                  key={topic.title}
                  href={topic.href}
                  className="group flex flex-col rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] p-5 shadow-[0_8px_18px_rgba(90,64,28,0.05)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                    <PublicIcon
                      name={getContactTopicIcon(index)}
                      className="h-5 w-5"
                    />
                  </span>
                  <h3 className="mt-3 text-base font-black text-[#14231E]">
                    {topic.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#4F5F58]">
                    {topic.text}
                  </p>
                  <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#0F8F83]">
                    {topic.label}
                    <span aria-hidden="true" className="transition group-hover:-translate-x-0.5">
                      ←
                    </span>
                  </p>
                </Link>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="before-contact"
            className="space-y-4 rounded-2xl border border-[#E8D6A8] bg-[#FFF8E8] p-5 shadow-[0_14px_32px_rgba(154,101,4,0.06)] sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFE9B0] text-[#9A6504]">
                <PublicIcon name="info" className="h-5 w-5" />
              </span>
              <h2
                id="before-contact"
                className="text-2xl font-black leading-tight text-[#7A4F03]"
              >
                לפני שפונים
              </h2>
            </div>

            <ul className="space-y-3 text-sm leading-7 text-[#4F5F58]">
              {quickNotes.map((note) => (
                <li key={note} className="flex gap-3">
                  <PublicIcon
                    name="check"
                    className="mt-1 h-4 w-4 shrink-0 text-[#9A6504]"
                  />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="whatsapp-contact"
            className="grid gap-4 rounded-[1.75rem] border border-[#DDE9DF] bg-[linear-gradient(135deg,#FFFEFA_0%,#F5FBF7_100%)] p-6 shadow-[0_18px_44px_rgba(15,143,131,0.10)] sm:grid-cols-[1fr_auto] sm:items-center sm:p-8"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">
                עדיין צריכים לדבר?
              </p>
              <h2
                id="whatsapp-contact"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                שלחו שאלה נקודתית
              </h2>
              <p className="text-sm leading-7 text-[#4F5F58]">
                מתאים לשאלה קצרה אחרי שקראתם את ההסבר באתר. להוספת עסק או
                עדכון פרטים, השתמשו בטופס ההצטרפות.
              </p>
            </div>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#1EA75A] px-5 py-3 text-sm font-black text-white shadow-[0_14px_30px_rgba(30,167,90,0.22)] transition hover:-translate-y-0.5 hover:bg-[#178C4A] focus:outline-none focus:ring-2 focus:ring-[#1EA75A] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
            >
              <PublicIcon name="whatsapp" className="h-4 w-4" />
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
