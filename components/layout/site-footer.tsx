import Image from "next/image";
import Link from "next/link";

import PublicIcon from "@/components/shared/public-icon";
import { FACEBOOK_PAGE_URL } from "@/lib/social-links";

const LOGO_SRC = "/logo.png";
const CONTACT_WHATSAPP_URL = `https://wa.me/972505863776?text=${encodeURIComponent(
  "היי, קראתי את ההסבר באתר BY+ ויש לי שאלה נקודתית לגבי:"
)}`;

const navLinks = [
  { href: "/businesses", label: "כל העסקים" },
  { href: "/join?source=footer", label: "הוספת עסק / המלצה" },
  { href: "/how-it-works", label: "איך זה עובד" },
  { href: "/about", label: "מי אנחנו" },
  { href: "/founders", label: "נבחרת המייסדים" },
  { href: "/partnerships", label: "שיתופי פעולה" },
  { href: "/contact", label: "יצירת קשר" },
];

const helpLinks = [
  { href: "/how-it-works", label: "הסבר מלא על BY+" },
  { href: "/guide", label: "מדריך קצר לתושב" },
  { href: "/tools", label: "כלים לתושבים ולעסקים" },
  { href: "/join?source=footer-help", label: "שליחת עסק לבדיקה" },
  { href: "/businesses", label: "צפייה בכל העסקים" },
];

const legalLinks = [
  { href: "/terms", label: "תנאי שימוש" },
  { href: "/privacy", label: "מדיניות פרטיות" },
  { href: "/accessibility", label: "הצהרת נגישות" },
];

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <>
      <a
        href={CONTACT_WHATSAPP_URL}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="שאלה נקודתית על BY+ בוואטסאפ"
        className="by-wave-trigger fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-teal-400/45 bg-[#0F2F2A] px-3.5 py-2.5 text-xs font-semibold text-[#EFFFFB] shadow-[0_14px_34px_rgba(45,212,191,0.2)] transition hover:-translate-y-0.5 hover:bg-[#123A34] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#081122] sm:bottom-6 sm:text-sm"
      >
        <PublicIcon name="whatsapp" className="by-wave-icon h-4 w-4 text-[#2DD4BF]" />
        <span>שאלה נקודתית</span>
      </a>

      <footer className="relative overflow-hidden border-t border-[rgba(99,102,241,0.24)] bg-[linear-gradient(180deg,#081122_0%,#050914_100%)] px-4 py-12 text-sm text-[#9DA3C8] transition-colors">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-[#2DD4BF]/40 to-transparent" />
        <div className="pointer-events-none absolute -right-32 -top-32 h-72 w-72 rounded-full bg-[#4F6FE8]/10 blur-3xl dark:bg-[#4F6FE8]/12" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-[#2DD4BF]/10 blur-3xl dark:bg-[#2DD4BF]/8" />

        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 sm:px-4">
          <div className="grid gap-8 rounded-3xl border border-[rgba(99,102,241,0.2)] bg-[rgba(13,22,43,0.48)] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.25)] backdrop-blur md:grid-cols-[1.35fr_0.85fr_0.85fr_0.8fr] md:gap-10">
            <div className="flex flex-col gap-4">
              <Link
                href="/"
                className="flex w-fit items-center gap-3 rounded-2xl border border-[rgba(99,108,200,0.2)] bg-[#111220] px-3 py-2 shadow-sm transition hover:-translate-y-0.5 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-white dark:border-[rgba(99,108,200,0.2)] dark:bg-[#15162A] dark:focus:ring-offset-[#111220]"
                aria-label="BY+ - חזרה לעמוד הבית"
              >
                <Image
                  src={LOGO_SRC}
                  alt=""
                  width={120}
                  height={32}
                  className="h-8 w-auto opacity-95 dark:opacity-90"
                  style={{ width: "auto" }}
                />

                <span className="hidden text-sm font-black text-slate-900 dark:text-[#EEF0FF] sm:inline">
                  באר יעקב פלוס
                </span>
              </Link>

              <div>
                <p className="text-base font-black text-[#EEF0FF]">
                  התשובה המקומית ב־10 שניות.
                </p>
                <p className="mt-1 text-xs font-medium text-[#9DA3C8]">
                  מאגר מקומי שנבדק ידנית ומתעדכן בהדרגה.
                </p>
              </div>

              <p className="max-w-sm text-xs leading-6 text-[#94a3b8]">
                BY+ הוא מיזם פרטי ועצמאי, לא אתר רשמי של עיריית באר יעקב. המאגר נבנה
                בהדרגה, ועסקים ונותני שירותים יוצגו רק לאחר בדיקה ואישור.
              </p>

              <p className="max-w-sm rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-4 py-3 text-xs leading-6 text-[#A7F3D0]">
                מחפשים הסבר לפני שפונים?{" "}
                <Link
                  href="/how-it-works"
                  className="font-black text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.45)] underline-offset-4 transition hover:text-[#5EEAD4]"
                >
                  קראו כאן איך זה עובד
                </Link>
                .
              </p>

              <div className="flex flex-wrap gap-2">
                <Link
                  href="/join?source=footer-brand-cta"
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-2.5 py-1.5 text-xs font-black text-[#2DD4BF] transition hover:-translate-y-0.5 hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220]"
                >
                  <PublicIcon name="plus-circle" className="h-3.5 w-3.5" />
                  הוספת עסק / המלצה
                </Link>

                <a
                  href={FACEBOOK_PAGE_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="עמוד הפייסבוק של באר יעקב פלוס"
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[rgba(99,108,200,0.2)] bg-[#111220] px-2.5 py-1.5 text-xs font-bold text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-[rgba(24,119,242,0.45)] hover:bg-[rgba(24,119,242,0.08)] hover:text-[#1877F2] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-white dark:border-[rgba(157,163,200,0.16)] dark:bg-[#15162A] dark:text-[#9DA3C8] dark:hover:border-[rgba(24,119,242,0.55)] dark:hover:bg-[rgba(24,119,242,0.10)] dark:hover:text-[#1877F2] dark:focus:ring-offset-[#111220]"
                >
                  <FacebookIcon className="h-4 w-4" />
                  <span>עקבו בפייסבוק</span>
                </a>
              </div>
            </div>

            <nav aria-label="ניווט מהיר" className="flex flex-col gap-4">
              <h2 className="text-[11px] font-black tracking-[0.22em] text-slate-400 dark:text-[#5B6080]">
                ניווט מהיר
              </h2>
              <ul className="space-y-1.5">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-2 rounded-lg px-0 py-2 text-sm font-medium text-[#9DA3C8] transition hover:translate-x-[-2px] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-white dark:text-[#9DA3C8] dark:hover:text-[#EEF0FF] dark:focus:ring-offset-[#111220]"
                    >
                      <PublicIcon
                        name={getFooterLinkIcon(link.href)}
                        className="h-3.5 w-3.5 text-[#5B6080]"
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="לפני שפונים" className="flex flex-col gap-4">
              <h2 className="text-[11px] font-black tracking-[0.22em] text-slate-400 dark:text-[#5B6080]">
                לפני שפונים
              </h2>
              <ul className="space-y-1.5">
                {helpLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-2 rounded-lg px-0 py-2 text-sm font-medium text-[#9DA3C8] transition hover:translate-x-[-2px] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-white dark:text-[#9DA3C8] dark:hover:text-[#EEF0FF] dark:focus:ring-offset-[#111220]"
                    >
                      <PublicIcon
                        name={getFooterHelpIcon(link.href)}
                        className="h-3.5 w-3.5 text-[#5B6080]"
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="מידע משפטי" className="flex flex-col gap-4">
              <h2 className="text-[11px] font-black tracking-[0.22em] text-slate-400 dark:text-[#5B6080]">
                משפטי
              </h2>
              <ul className="space-y-1.5">
                {legalLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-2 rounded-lg px-0 py-2 text-sm font-medium text-[#9DA3C8] transition hover:translate-x-[-2px] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-white dark:text-[#9DA3C8] dark:hover:text-[#EEF0FF] dark:focus:ring-offset-[#111220]"
                    >
                      <PublicIcon
                        name={getFooterLegalIcon(link.href)}
                        className="h-3.5 w-3.5 text-[#5B6080]"
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="flex flex-col gap-2 border-t border-[rgba(99,108,200,0.12)] pt-5 text-xs text-[#64748b] sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-[#94a3b8]">
                מיזם עצמאי לבאר יעקב. עסקים, בעלי מקצוע ונותני שירותים מקומיים,
                בדיקה ידנית, תשובה ב־10 שניות.
              </p>
              <p>© {year} BY+ | באר יעקב פלוס</p>
            </div>
            <p>
              נבנה באהבה על ידי{" "}
              <a
                href="https://studio-haim.com/"
                target="_blank"
                rel="noreferrer noopener"
                className="font-semibold text-slate-500 underline decoration-slate-300 underline-offset-4 transition hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-white dark:text-[#9DA3C8] dark:decoration-[rgba(99,108,200,0.45)] dark:hover:text-[#EEF0FF] dark:focus:ring-offset-[#111220]"
              >
                Studio Haim
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}

function getFooterLinkIcon(href: string) {
  if (href.startsWith("/businesses")) {
    return "layout-grid";
  }
  if (href.startsWith("/join")) {
    return "plus-circle";
  }
  if (href.startsWith("/how-it-works")) {
    return "help-circle";
  }
  if (href.startsWith("/about")) {
    return "info";
  }
  if (href.startsWith("/founders")) {
    return "award";
  }
  if (href.startsWith("/contact")) {
    return "mail";
  }
  return "heart-handshake";
}

function getFooterHelpIcon(href: string) {
  if (href.startsWith("/join")) {
    return "shield-check";
  }
  if (href.startsWith("/businesses")) {
    return "search";
  }
  if (href.startsWith("/guide")) {
    return "map-pin";
  }
  if (href.startsWith("/tools")) {
    return "sparkles";
  }
  return "info";
}

function getFooterLegalIcon(href: string) {
  if (href.startsWith("/privacy")) {
    return "shield-check";
  }
  if (href.startsWith("/accessibility")) {
    return "heart-handshake";
  }
  return "info";
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
    >
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.92 3.78-3.92 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
    </svg>
  );
}

