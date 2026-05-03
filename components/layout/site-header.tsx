import Link from "next/link";

const navLinks = [
  { href: "/#how-it-works", label: "איך זה עובד" },
  { href: "/#join-byplus", label: "הצטרפות" },
  { href: "/privacy", label: "פרטיות" },
  { href: "/accessibility", label: "נגישות" },
  { href: "/contact", label: "יצירת קשר" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(99,108,200,0.18)] bg-[#0D0E1A]/90 backdrop-blur-xl">
      <a
        href="#main-content"
        className="absolute right-4 top-[-120px] z-50 rounded-xl bg-[#2DD4BF] px-4 py-2 text-sm font-semibold text-[#0D0E1A] transition focus:top-4 focus:outline-none focus:ring-2 focus:ring-white"
      >
        דלגו לתוכן המרכזי
      </a>

      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
          aria-label="BY+ באר יעקב פלוס - מעבר לעמוד הבית"
        >
          <span className="rounded-xl bg-gradient-to-br from-[#4F6FE8] to-[#8B5CF6] px-3 py-1.5 text-lg font-semibold text-white shadow-sm">
            BY+
          </span>
          <span className="text-sm font-medium text-[#9DA3C8]">באר יעקב פלוס</span>
        </Link>

        <nav aria-label="ניווט ראשי" className="flex flex-wrap items-center gap-1 text-sm">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-2 font-medium text-[#9DA3C8] transition hover:bg-[#161728] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden text-xs font-medium text-[#5B6080] sm:inline">יוזמה פרטית</span>
          <Link
            href="/#join-byplus"
            className="rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
          >
            הצטרפו למאגר
          </Link>
        </div>
      </div>
    </header>
  );
}
