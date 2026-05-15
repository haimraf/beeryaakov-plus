import Image from "next/image";
import Link from "next/link";

import MobileNavMenu from "@/components/layout/mobile-nav-menu";
import PublicIcon from "@/components/shared/public-icon";

const LOGO_SRC = "/logo.png";

const navLinks = [
  { href: "/businesses", label: "כל העסקים" },
  { href: "/how-it-works", label: "איך זה עובד" },
  { href: "/partnerships", label: "שיתופי פעולה" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(148,163,184,0.18)] bg-[rgba(8,17,34,0.86)] shadow-[0_12px_35px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-colors duration-300 dark:border-[rgba(99,108,200,0.18)] dark:bg-[#090A16]/90 dark:shadow-[0_18px_55px_rgba(0,0,0,0.28)] supports-[backdrop-filter]:bg-[rgba(8,17,34,0.76)]">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-l from-transparent via-[#2DD4BF]/45 to-transparent" />

      <a
        href="#main-content"
        className="pointer-events-none absolute right-4 top-4 z-50 h-px w-px overflow-hidden whitespace-nowrap rounded-xl bg-[#2DD4BF] px-0 py-0 text-sm font-semibold text-[#0D0E1A] opacity-0 [clip:rect(0,0,0,0)] focus:pointer-events-auto focus:h-auto focus:w-auto focus:overflow-visible focus:px-4 focus:py-2 focus:opacity-100 focus:[clip:auto] focus:outline-none focus:ring-2 focus:ring-white focus-visible:pointer-events-auto focus-visible:h-auto focus-visible:w-auto focus-visible:overflow-visible focus-visible:px-4 focus-visible:py-2 focus-visible:opacity-100 focus-visible:[clip:auto]"
      >
        דלגו לתוכן המרכזי
      </a>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 sm:px-8 sm:py-4">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-3 rounded-2xl px-1 py-1 transition hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#081122]"
          aria-label="BY+ באר יעקב פלוס - מעבר לעמוד הבית"
        >
          <span className="relative flex h-11 items-center rounded-2xl border border-[rgba(148,163,184,0.2)] bg-[rgba(13,22,43,0.78)] px-3 shadow-sm transition group-hover:-translate-y-0.5 dark:border-[rgba(99,108,200,0.24)] dark:bg-[#111220] dark:shadow-[0_12px_30px_rgba(0,0,0,0.22)]">
            <Image
              src={LOGO_SRC}
              alt=""
              width={140}
              height={40}
              priority
              className="h-8 w-auto brightness-95 dark:brightness-110 sm:h-9"
              style={{ width: "auto" }}
            />
          </span>

          <span className="hidden leading-tight md:block">
            <span className="block text-sm font-black tracking-tight text-[#EEF0FF]">
              באר יעקב פלוס
            </span>
            <span className="block text-[11px] font-medium text-[#9DA3C8]">
              תשובה מקומית ב־10 שניות
            </span>
          </span>
        </Link>

        <nav
          aria-label="ניווט ראשי"
          className="hidden justify-center gap-1 rounded-full border border-[rgba(148,163,184,0.16)] bg-[rgba(13,22,43,0.72)] p-1 text-sm shadow-inner sm:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold text-[#9DA3C8] transition hover:bg-[rgba(79,111,232,0.16)] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#081122]"
            >
              <PublicIcon
                name={getHeaderNavIcon(link.href)}
                className="h-3.5 w-3.5"
              />
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-2">
          <MobileNavMenu />

          <Link
            href="/join?submitter=business&source=header"
            className="group relative inline-flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-3 py-2 text-sm font-black text-white shadow-[0_10px_26px_rgba(79,111,232,0.26)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(79,111,232,0.36)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#081122] active:scale-95 sm:px-4"
          >
            <span className="pointer-events-none absolute inset-0 bg-white/0 transition group-hover:bg-white/10" />
            <PublicIcon
              name="plus-circle"
              className="relative h-4 w-4 sm:ml-1"
            />
            <span className="relative sm:hidden">הוספה</span>
            <span className="relative hidden sm:inline lg:hidden">הוספת עסק</span>
            <span className="relative hidden whitespace-nowrap lg:inline">
              הוספת עסק ללא עלות
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function getHeaderNavIcon(href: string) {
  if (href === "/businesses") {
    return "layout-grid";
  }
  if (href === "/how-it-works") {
    return "help-circle";
  }
  return "heart-handshake";
}
