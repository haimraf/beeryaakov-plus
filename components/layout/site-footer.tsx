import Image from "next/image";
import Link from "next/link";

const LOGO_SRC = "/logo.png";
const FACEBOOK_URL = "https://www.facebook.com/BeerYaakovPlus/";
const CONTACT_WHATSAPP_URL = `https://wa.me/972505863776?text=${encodeURIComponent(
  "היי, אשמח לדבר על BY+ באר יעקב פלוס."
)}`;

const navLinks = [
  { href: "/about", label: "מי אנחנו" },
  { href: "/partnerships", label: "שיתופי פעולה" },
  { href: "/contact", label: "יצירת קשר" },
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
        aria-label="יצירת קשר עם BY+ בוואטסאפ"
        className="by-wave-trigger fixed bottom-24 left-4 z-40 inline-flex items-center gap-2 rounded-full border border-[rgba(45,212,191,0.45)] bg-[#0F2F2A] px-4 py-3 text-sm font-semibold text-[#EFFFFB] shadow-[0_18px_45px_rgba(45,212,191,0.22)] transition hover:-translate-y-0.5 hover:bg-[#123A34] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:bottom-6"
      >
        <WhatsAppIcon className="by-wave-icon h-5 w-5 text-[#2DD4BF]" />
        <span>צור קשר</span>
      </a>

      <footer className="border-t border-[rgba(99,108,200,0.18)] bg-[#111220] px-4 py-12 text-sm text-[#9DA3C8]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 sm:px-4">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr] md:gap-12">
            <div className="flex flex-col gap-4">
              <Link
                href="/"
                className="flex w-fit items-center rounded-2xl px-1 py-1 transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220]"
                aria-label="BY+ - חזרה לעמוד הבית"
              >
                <Image
                  src={LOGO_SRC}
                  alt=""
                  width={120}
                  height={32}
                  className="h-9 w-auto opacity-90"
                  style={{ width: "auto" }}
                />
              </Link>
              <p className="text-base font-semibold text-[#EEF0FF]">
                התשובה שלכם ב־10 שניות.
              </p>
              <p className="max-w-sm text-xs leading-6 text-[#5B6080]">
                BY+ הוא מיזם פרטי ועצמאי, לא אתר רשמי של עיריית באר יעקב. המאגר
                נבנה בהדרגה, ועסקים יוצגו רק לאחר בדיקה ואישור.
              </p>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="עמוד הפייסבוק של באר יעקב פלוס"
                className="mt-1 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(157,163,200,0.16)] text-[#5B6080] transition hover:border-[rgba(157,163,200,0.35)] hover:bg-[rgba(157,163,200,0.06)] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220]"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
            </div>

            <nav aria-label="ניווט מהיר" className="flex flex-col gap-4">
              <h2 className="text-[11px] font-semibold tracking-[0.22em] text-[#5B6080]">
                ניווט מהיר
              </h2>
              <ul className="space-y-2.5">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="rounded text-sm transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="מידע משפטי" className="flex flex-col gap-4">
              <h2 className="text-[11px] font-semibold tracking-[0.22em] text-[#5B6080]">
                משפטי
              </h2>
              <ul className="space-y-2.5">
                {legalLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="rounded text-sm transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="flex flex-col gap-2 border-t border-[rgba(99,108,200,0.12)] pt-5 text-xs text-[#5B6080] sm:flex-row sm:items-center sm:justify-between">
            <p>© {year} BY+ — באר יעקב פלוס</p>
            <p>
              נבנה באהבה על ידי{" "}
              <a
                href="https://studio-haim.com/"
                target="_blank"
                rel="noreferrer noopener"
                className="font-semibold text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220]"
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

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
    >
      <path
        d="M5.2 18.8 6 15.7a7.3 7.3 0 1 1 2.8 2.6l-3.6.5Z"
        className="fill-current opacity-20"
      />
      <path
        d="M8.9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 1.8c.1.3.1.5-.1.7l-.4.5c-.1.2-.2.3 0 .5.4.8 1.1 1.5 2 2 .2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.7-.1l1.8.8c.3.1.4.3.4.6 0 .6-.4 1.6-1.1 1.9-.7.4-2.1.3-3.8-.6-2.3-1.2-4.1-3.1-5.1-5.1-.6-1.2-.4-2.1-.1-2.7Z"
        className="fill-current"
      />
      <path
        d="M5.2 18.8 6 15.7a7.3 7.3 0 1 1 2.8 2.6l-3.6.5Z"
        className="stroke-current"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
