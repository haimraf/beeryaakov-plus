import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/components/shared/theme-toggle";

const LOGO_SRC = "/logo.png";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(99,108,200,0.18)] bg-white/90 dark:bg-[#0D0E1A]/90 backdrop-blur-xl supports-[backdrop-filter]:bg-white/75 dark:supports-[backdrop-filter]:bg-[#0D0E1A]/75 transition-colors duration-300">
      <a
        href="#main-content"
        className="pointer-events-none absolute right-4 top-4 z-50 h-px w-px overflow-hidden whitespace-nowrap rounded-xl bg-[#2DD4BF] px-0 py-0 text-sm font-semibold text-[#0D0E1A] opacity-0 [clip:rect(0,0,0,0)] focus:pointer-events-auto focus:h-auto focus:w-auto focus:overflow-visible focus:px-4 focus:py-2 focus:opacity-100 focus:[clip:auto] focus:outline-none focus:ring-2 focus:ring-white focus-visible:pointer-events-auto focus-visible:h-auto focus-visible:w-auto focus-visible:overflow-visible focus-visible:px-4 focus-visible:py-2 focus-visible:opacity-100 focus-visible:[clip:auto]"
      >
        דלגו לתוכן המרכזי
      </a>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-2 px-4 py-3 sm:px-8 sm:py-4">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-2xl px-1 py-1 transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-[#0D0E1A]"
          aria-label="BY+ באר יעקב פלוס - מעבר לעמוד הבית"
        >
          <Image
            src={LOGO_SRC}
            alt=""
            width={140}
            height={40}
            priority
            className="h-9 w-auto sm:h-10 dark:brightness-100 brightness-90"
            style={{ width: "auto" }}
          />
          <span className="hidden text-sm font-bold text-[#4F6FE8] dark:text-[#9DA3C8] md:inline">
            באר יעקב פלוס
          </span>
        </Link>

        <nav
          aria-label="ניווט ראשי"
          className="hidden justify-center gap-1 text-sm sm:flex"
        >
          <Link
            href="/#how-it-works"
            className="rounded-full px-3 py-2 font-medium text-slate-600 dark:text-[#9DA3C8] transition hover:bg-slate-100 dark:hover:bg-[#161728] hover:text-[#4F6FE8] dark:hover:text-[#EEF0FF]"
          >
            איך זה עובד
          </Link>
          <Link
            href="/partnerships"
            className="rounded-full px-3 py-2 font-medium text-slate-600 dark:text-[#9DA3C8] transition hover:bg-slate-100 dark:hover:bg-[#161728] hover:text-[#4F6FE8] dark:hover:text-[#EEF0FF]"
          >
            שיתופי פעולה
          </Link>
        </nav>

        <div className="flex items-center justify-end gap-2">
          <ThemeToggle />
          <Link
            href="/#join-byplus"
            className="justify-self-end rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-3 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:scale-105 active:scale-95 sm:px-4"
          >
            <span className="sm:hidden">הגישו</span>
            <span className="hidden sm:inline">הגישו מועמדות</span>
          </Link>
        </div>
      </div>
    </header>
  );
}