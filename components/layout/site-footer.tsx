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
  { href: "/for-businesses?source=footer-owners", label: "לבעלי עסקים" },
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
        className="by-wave-trigger fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#0F8F83]/35 bg-[#0F8F83] px-3.5 py-2.5 text-xs font-semibold text-white shadow-[0_14px_34px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#F4EFE6] sm:bottom-6 sm:text-sm"
      >
        <PublicIcon name="whatsapp" className="by-wave-icon h-4 w-4 text-white" />
        <span>שאלה נקודתית</span>
      </a>

      <footer className="relative overflow-hidden border-t border-[#E8DDD0] bg-[#F4EFE6] px-4 py-12 text-sm text-[#5C6B64] transition-colors">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-[#0F8F83]/30 to-transparent" />

        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 sm:px-4">
          <div className="grid gap-8 rounded-3xl border border-[#E8DDD0] bg-[#FFFEFA] p-6 shadow-[0_18px_45px_rgba(90,64,28,0.09)] md:grid-cols-[1.35fr_0.85fr_0.85fr_0.8fr] md:gap-10">
            <div className="flex flex-col gap-4">
              <Link
                href="/"
                className="flex w-fit items-center gap-3 rounded-2xl border border-[#DDE9DF] bg-[#FFFEFA] px-3 py-2 shadow-[0_8px_20px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
                aria-label="BY+ - חזרה לעמוד הבית"
              >
                <Image
                  src={LOGO_SRC}
                  alt=""
                  width={120}
                  height={32}
                  className="h-8 w-auto opacity-95"
                  style={{ width: "auto" }}
                />

                <span className="hidden text-sm font-black text-[#14231E] sm:inline">
                  באר יעקב פלוס
                </span>
              </Link>

              <div>
                <p className="text-base font-black text-[#14231E]">
                  התשובה המקומית ב־10 שניות.
                </p>
                <p className="mt-1 text-xs font-medium text-[#5C6B64]">
                  מאגר מקומי שנבדק ידנית ומתעדכן בהדרגה.
                </p>
              </div>

              <p className="max-w-sm text-xs leading-6 text-[#5C6B64]">
                BY+ הוא מיזם פרטי ועצמאי, לא אתר רשמי של עיריית באר יעקב. המאגר נבנה
                בהדרגה, ועסקים ונותני שירותים יוצגו רק לאחר בדיקה ואישור.
              </p>

              <p className="max-w-sm rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] px-4 py-3 text-xs leading-6 text-[#31554D]">
                מחפשים הסבר לפני שפונים?{" "}
                <Link
                  href="/how-it-works"
                  className="font-black text-[#0F766E] underline decoration-[#A9D7CF] underline-offset-4 transition hover:text-[#0B4F49] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#F5FBF7]"
                >
                  קראו כאן איך זה עובד
                </Link>
                .
              </p>

              <div className="flex flex-wrap gap-2">
                <Link
                  href="/join?source=footer-brand-cta"
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#0F8F83]/30 bg-[#EAF7F3] px-2.5 py-1.5 text-xs font-black text-[#0F766E] transition hover:-translate-y-0.5 hover:bg-[#DFF2ED] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
                >
                  <PublicIcon name="plus-circle" className="h-3.5 w-3.5" />
                  הוספת עסק / המלצה
                </Link>

                <a
                  href={FACEBOOK_PAGE_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="עמוד הפייסבוק של באר יעקב פלוס"
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-2.5 py-1.5 text-xs font-bold text-[#4F5F58] shadow-sm transition hover:-translate-y-0.5 hover:border-[rgba(24,119,242,0.35)] hover:bg-[rgba(24,119,242,0.06)] hover:text-[#1877F2] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
                >
                  <FacebookIcon className="h-4 w-4" />
                  <span>עקבו בפייסבוק</span>
                </a>
              </div>
            </div>

            <nav aria-label="ניווט מהיר" className="flex flex-col gap-4">
              <h2 className="text-[11px] font-black tracking-[0.22em] text-[#9A6504]">
                ניווט מהיר
              </h2>
              <ul className="space-y-1.5">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-2 rounded-lg px-0 py-2 text-sm font-medium text-[#4F5F58] transition hover:translate-x-[-2px] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
                    >
                      <PublicIcon
                        name={getFooterLinkIcon(link.href)}
                        className="h-3.5 w-3.5 text-[#7D6D55]"
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="לפני שפונים" className="flex flex-col gap-4">
              <h2 className="text-[11px] font-black tracking-[0.22em] text-[#9A6504]">
                לפני שפונים
              </h2>
              <ul className="space-y-1.5">
                {helpLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-2 rounded-lg px-0 py-2 text-sm font-medium text-[#4F5F58] transition hover:translate-x-[-2px] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
                    >
                      <PublicIcon
                        name={getFooterHelpIcon(link.href)}
                        className="h-3.5 w-3.5 text-[#7D6D55]"
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="מידע משפטי" className="flex flex-col gap-4">
              <h2 className="text-[11px] font-black tracking-[0.22em] text-[#9A6504]">
                משפטי
              </h2>
              <ul className="space-y-1.5">
                {legalLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-2 rounded-lg px-0 py-2 text-sm font-medium text-[#4F5F58] transition hover:translate-x-[-2px] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
                    >
                      <PublicIcon
                        name={getFooterLegalIcon(link.href)}
                        className="h-3.5 w-3.5 text-[#7D6D55]"
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="flex flex-col gap-2 border-t border-[#E0D5C8] pt-5 text-xs text-[#6A766F] sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-[#5C6B64]">
                מיזם עצמאי לבאר יעקב. עסקים, בעלי מקצוע ונותני שירותים מקומיים,
                בדיקה ידנית, תשובה ב־10 שניות.
              </p>
              <p>© {year} BY+ | באר יעקב פלוס</p>
            </div>
            <a
              href="https://studio-haim.com/"
              target="_blank"
              rel="noreferrer noopener"
              aria-label={"\u05e0\u05d1\u05e0\u05d4 \u05d1\u05d0\u05d4\u05d1\u05d4 \u05e2\u05dc \u05d9\u05d3\u05d9 Studio Haim"}
              className="group inline-flex w-fit items-center gap-2 rounded-2xl border border-[#0F8F83]/20 bg-[#FFFEFA]/80 px-3 py-2 font-semibold text-[#31554D] shadow-[0_6px_18px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83]/45 hover:bg-[#F5FBF7] hover:shadow-[0_10px_24px_rgba(15,143,131,0.12)] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#F4EFE6]"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#EAF7F3] text-sm shadow-inner transition group-hover:scale-110 group-hover:bg-[#DFF2ED]"
              >
                {"\u2764\uFE0F"}
              </span>
              <span className="text-xs text-[#5C6B64]">{"\u05e0\u05d1\u05e0\u05d4 \u05d1\u05be\u2764\uFE0F \u05e2\u05dc \u05d9\u05d3\u05d9"}</span>
              <span className="text-xs font-black text-[#0F766E] underline decoration-[#A9D7CF] underline-offset-4 transition group-hover:text-[#0B4F49]">Studio Haim</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-[#0F8F83] transition group-hover:-translate-x-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7 17 17 7" />
                <path d="M9 7h8v8" />
              </svg>
            </a>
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
  if (href.startsWith("/for-businesses")) {
    return "plus-circle";
  }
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

