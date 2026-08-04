import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";

export const metadata: Metadata = {
  title: "\u{5d4}\u{5e2}\u{5de}\u{5d5}\u{5d3} \u{5dc}\u{5d0} \u{5e0}\u{5de}\u{5e6}\u{5d0}",
  description:
    "\u{5d4}\u{5e2}\u{5de}\u{5d5}\u{5d3} \u{5e9}\u{5d7}\u{5d9}\u{5e4}\u{5e9}\u{5ea}\u{5dd} \u{5d0}\u{5d9}\u{5e0}\u{5d5} \u{5d6}\u{5de}\u{5d9}\u{5df} \u{5d1}-BY+. \u{5d0}\u{5e4}\u{5e9}\u{5e8} \u{5dc}\u{5d7}\u{5d6}\u{5d5}\u{5e8} \u{5dc}\u{5e2}\u{5de}\u{5d5}\u{5d3} \u{5d4}\u{5d1}\u{5d9}\u{5ea} \u{5d0}\u{5d5} \u{5dc}\u{5e2}\u{5d1}\u{5d5}\u{5e8} \u{5dc}\u{5db}\u{5dc} \u{5d4}\u{5e2}\u{5e1}\u{5e7}\u{5d9}\u{5dd} \u{5d1}\u{5d1}\u{5d0}\u{5e8} \u{5d9}\u{5e2}\u{5e7}\u{5d1}.",
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />

      <main
        id="main-content"
        className="relative isolate mx-auto flex min-h-[58vh] w-full max-w-6xl items-center overflow-hidden px-4 py-12 sm:px-8 sm:py-16"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -right-24 top-8 h-64 w-64 rounded-full bg-[#D9F2EC] blur-3xl sm:h-80 sm:w-80" />
          <div className="absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-[#FFF0C7] blur-3xl sm:h-80 sm:w-80" />
        </div>

        <article className="w-full overflow-hidden rounded-[2rem] border border-[#E8DDD0] bg-[#FFFEFA]/95 shadow-[0_22px_60px_rgba(90,64,28,0.12)]">
          <div className="grid gap-8 px-5 py-8 sm:px-10 sm:py-12 lg:grid-cols-[0.75fr_1.25fr] lg:items-center lg:gap-12">
            <div className="relative flex min-h-52 items-center justify-center overflow-hidden rounded-3xl border border-[#DDE9DF] bg-[#F2FAF8] p-6 sm:min-h-64">
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#0F8F83] via-[#F4C95D] to-[#0F8F83]" />
              <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-[10px] border-[#FFFEFA] bg-[#0F8F83] text-5xl font-black tracking-tight text-white shadow-[0_16px_36px_rgba(15,143,131,0.24)] sm:h-44 sm:w-44 sm:text-6xl">
                404
              </div>
              <span aria-hidden="true" className="absolute bottom-5 rounded-full border border-[#E4C468] bg-[#FFF7D8] px-3 py-1 text-xs font-black text-[#855B05]">
                {"\u{5d4}\u{5e2}\u{5de}\u{5d5}\u{5d3} \u{5dc}\u{5d0} \u{5e0}\u{5de}\u{5e6}\u{5d0}"}
              </span>
            </div>

            <div className="space-y-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#B8DDD5] bg-[#EAF7F3] px-3 py-1.5 text-xs font-black tracking-wide text-[#0B766D]">
                <PublicIcon name="search" className="h-3.5 w-3.5" />
                {"\u{5e7}\u{5d9}\u{5e9}\u{5d5}\u{5e8} \u{5e9}\u{5dc}\u{5d0} \u{5de}\u{5e6}\u{5d0}\u{5e0}\u{5d5}"}
              </p>

              <div className="space-y-3">
                <h1 className="max-w-2xl text-3xl font-black leading-tight tracking-tight text-[#14231E] sm:text-5xl">
                  {"\u{5e0}\u{5e8}\u{5d0}\u{5d4} \u{5e9}\u{5d4}\u{5d2}\u{5e2}\u{5ea}\u{5dd} \u{5dc}\u{5e2}\u{5de}\u{5d5}\u{5d3} \u{5e9}\u{5db}\u{5d1}\u{5e8} \u{5dc}\u{5d0} \u{5e0}\u{5de}\u{5e6}\u{5d0} \u{5db}\u{5d0}\u{5df}."}
                </h1>
                <p className="max-w-xl text-base leading-8 text-[#4F5F58] sm:text-lg">
                  {"\u{5d9}\u{5db}\u{5d5}\u{5dc} \u{5dc}\u{5d4}\u{5d9}\u{5d5}\u{5ea} \u{5e9}\u{5d4}\u{5db}\u{5ea}\u{5d5}\u{5d1}\u{5ea} \u{5d4}\u{5e9}\u{5ea}\u{5e0}\u{5ea}\u{5d4}, \u{5e9}\u{5d4}\u{5e7}\u{5d9}\u{5e9}\u{5d5}\u{5e8} \u{5d9}\u{5e9}\u{5df}, \u{5d0}\u{5d5} \u{5e9}\u{5d4}\u{5e2}\u{5e1}\u{5e7} \u{5e2}\u{5d3}\u{5d9}\u{5d9}\u{5df} \u{5dc}\u{5d0} \u{5e4}\u{5d5}\u{5e8}\u{5e1}\u{5dd} \u{5d1}\u{5de}\u{5d0}\u{5d2}\u{5e8}. \u{5d0}\u{5e4}\u{5e9}\u{5e8} \u{5dc}\u{5d4}\u{5de}\u{5e9}\u{5d9}\u{5da} \u{5de}\u{5db}\u{5d0}\u{5df} \u{5d1}\u{5e7}\u{5dc}\u{5d5}\u{5ea}."}
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
                <Link
                  href="/"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0F8F83] px-5 py-3 text-sm font-black text-white shadow-[0_10px_26px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] hover:shadow-[0_14px_32px_rgba(15,143,131,0.28)] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
                >
                  <PublicIcon name="home" className="h-4 w-4" />
                  {"\u{5d7}\u{5d6}\u{5e8}\u{5d4} \u{5dc}\u{5e2}\u{5de}\u{5d5}\u{5d3} \u{5d4}\u{5d1}\u{5d9}\u{5ea}"}
                </Link>

                <Link
                  href="/businesses"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#D6C9B9] bg-[#FFFDF8] px-5 py-3 text-sm font-black text-[#31554D] shadow-sm transition hover:-translate-y-0.5 hover:border-[#0F8F83]/45 hover:bg-[#F5FBF7] hover:text-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
                >
                  <PublicIcon name="layout-grid" className="h-4 w-4" />
                  {"\u{5dc}\u{5db}\u{5dc} \u{5d4}\u{5e2}\u{5e1}\u{5e7}\u{5d9}\u{5dd}"}
                </Link>
              </div>

              <aside className="rounded-2xl border border-[#E8DDD0] bg-[#FFF8E7] px-4 py-3 text-sm leading-7 text-[#5C6B64] sm:px-5">
                {"\u{5de}\u{5d7}\u{5e4}\u{5e9}\u{5d9}\u{5dd} \u{5e2}\u{5e1}\u{5e7} \u{5e9}\u{5d7}\u{5e1}\u{5e8} \u{5d1}\u{5de}\u{5d0}\u{5d2}\u{5e8}? \u{5d0}\u{5e4}\u{5e9}\u{5e8} "}<Link href="/join?source=not-found" className="font-black text-[#0B766D] underline decoration-[#A9D7CF] underline-offset-4 transition hover:text-[#075B54] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]">{"\u{5dc}\u{5e9}\u{5dc}\u{5d5}\u{5d7} \u{5dc}\u{5e0}\u{5d5} \u{5d4}\u{5de}\u{5dc}\u{5e6}\u{5d4}"}</Link>{" \u{5d5}\u{5e0}\u{5d1}\u{5d3}\u{5d5}\u{5e7} \u{5d0}\u{5d5}\u{5ea}\u{5d5} \u{5dc}\u{5e4}\u{5e0}\u{5d9} \u{5e4}\u{5e8}\u{5e1}\u{5d5}\u{5dd}."}
              </aside>
            </div>
          </div>
        </article>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
