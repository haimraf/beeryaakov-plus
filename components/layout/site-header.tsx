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
    <header className="by-site-header sticky top-0 z-40 backdrop-blur-xl transition-colors duration-300">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-l from-transparent via-[#0F8F83]/35 to-transparent" />

      <a
        href="#main-content"
        className="by-focus-ring pointer-events-none absolute right-4 top-4 z-50 h-px w-px overflow-hidden whitespace-nowrap rounded-xl bg-[#0F8F83] px-0 py-0 text-sm font-semibold text-white opacity-0 [clip:rect(0,0,0,0)] focus:pointer-events-auto focus:h-auto focus:w-auto focus:overflow-visible focus:px-4 focus:py-2 focus:opacity-100 focus:[clip:auto] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFBF2] focus-visible:pointer-events-auto focus-visible:h-auto focus-visible:w-auto focus-visible:overflow-visible focus-visible:px-4 focus-visible:py-2 focus-visible:opacity-100 focus-visible:[clip:auto]"
      >
        דלגו לתוכן המרכזי
      </a>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 sm:px-8 sm:py-4">
        <Link
          href="/"
          className="by-focus-ring group flex min-w-0 items-center gap-3 rounded-2xl px-1 py-1 transition hover:opacity-95 focus:outline-none"
          aria-label="BY+ באר יעקב פלוס - מעבר לעמוד הבית"
        >
          <span className="by-logo-lockup relative flex h-11 items-center px-3 transition group-hover:-translate-y-0.5">
            <Image
              src={LOGO_SRC}
              alt=""
              width={140}
              height={40}
              priority
              className="h-8 w-auto brightness-95 sm:h-9"
              style={{ width: "auto" }}
            />
          </span>

          <span className="hidden leading-tight md:block">
            <span className="block text-sm font-black tracking-tight text-[#14231E]">
              באר יעקב פלוס
            </span>
            <span className="block text-[11px] font-medium text-[#5C6B64]">
              תשובה מקומית ב־10 שניות
            </span>
          </span>
        </Link>

        <nav
          aria-label="ניווט ראשי"
          className="by-nav-shell hidden justify-center gap-1 p-1 text-sm sm:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="by-nav-link gap-1.5 px-3 py-1.5 font-semibold focus:outline-none"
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
            href="/for-businesses?source=header"
            className="by-button by-button--primary group relative overflow-hidden px-3 text-sm font-black focus:outline-none sm:px-4"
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
