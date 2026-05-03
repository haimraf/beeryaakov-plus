import Image from "next/image";
import Link from "next/link";

const LOGO_SRC = "/logo.png";

const footerLinks = [
  { href: "/about", label: "מי אנחנו" },
  { href: "/privacy", label: "מדיניות פרטיות" },
  { href: "/terms", label: "תנאי שימוש" },
  { href: "/accessibility", label: "הצהרת נגישות" },
  { href: "/contact", label: "יצירת קשר" },
];

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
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
  );
}
