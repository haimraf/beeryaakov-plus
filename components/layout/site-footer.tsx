import Image from "next/image";
import Link from "next/link";

const LOGO_SRC = "/logo.png";
const CONTACT_WHATSAPP_URL = `https://wa.me/972505863776?text=${encodeURIComponent(
  "היי, אשמח לדבר על BY+ באר יעקב פלוס."
)}`;

const footerLinks = [
  { href: "/about", label: "מי אנחנו" },
  { href: "/partnerships", label: "שיתופי פעולה" },
  { href: "/privacy", label: "מדיניות פרטיות" },
  { href: "/terms", label: "תנאי שימוש" },
  { href: "/accessibility", label: "הצהרת נגישות" },
  { href: "/contact", label: "יצירת קשר" },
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

      <footer className="border-t border-[rgba(99,108,200,0.18)] bg-[#111220] px-4 py-8 text-sm text-[#9DA3C8]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 sm:px-4">
          <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
            <Link
              href="/"
              className="flex w-fit items-center gap-3 rounded-2xl px-1 py-1 transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220]"
              aria-label="BY+ - חזרה לעמוד הבית"
            >
              <Image
                src={LOGO_SRC}
                alt=""
                width={120}
                height={32}
                className="h-8 w-auto opacity-90"
                style={{ width: "auto" }}
              />
              <span className="text-sm font-semibold text-[#EEF0FF]">
                התשובה שלכם ב־10 שניות.
              </span>
            </Link>

            <nav
              aria-label="קישורי מידע"
              className="flex flex-wrap items-center gap-1 md:justify-end"
            >
              {footerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-full px-3 py-1.5 transition hover:bg-[#161728] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="grid gap-3 border-t border-[rgba(99,108,200,0.12)] pt-4 text-xs leading-6 text-[#5B6080] md:grid-cols-[1fr_auto] md:items-end">
            <p className="max-w-3xl">
              BY+ הוא מיזם פרטי ועצמאי, לא אתר רשמי של עיריית באר יעקב. המאגר
              נבנה בהדרגה, ועסקים יוצגו באתר רק לאחר בדיקה ואישור.
            </p>
            <div className="space-y-1 md:text-left">
              <p className="whitespace-nowrap">© {year} BY+</p>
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
        </div>
      </footer>
    </>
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
