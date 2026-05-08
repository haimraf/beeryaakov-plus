"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import {
  hasConsentDecision,
  setConsent,
  subscribeToConsent,
} from "@/lib/consent";

function getSnapshot(): boolean {
  return !hasConsentDecision();
}

function getServerSnapshot(): boolean {
  return false;
}

export default function PrivacyBanner() {
  const isVisible = useSyncExternalStore(
    subscribeToConsent,
    getSnapshot,
    getServerSnapshot,
  );

  if (!isVisible) {
    return null;
  }

  return (
    <section
      aria-label="הודעת פרטיות וקובצי Cookies"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border border-[rgba(99,108,200,0.35)] bg-[#161728]/95 p-4 text-right shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:bottom-5 sm:flex sm:items-center sm:justify-between sm:gap-4"
    >
      <p className="text-sm leading-7 text-[#D7DBFF]">
        אנחנו משתמשים בקובצי Cookies חיוניים כדי שהאתר יפעל. אם תאשרו, נשתמש
        גם ב‑Google Analytics להבנת השימוש באתר וב‑Meta Pixel למדידת קמפיינים
        עתידיים. האתר הוא יוזמה פרטית ועצמאית, לא אתר רשמי של העירייה.{" "}
        <Link
          href="/privacy"
          className="font-semibold text-[#2DD4BF] underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
        >
          למידע נוסף
        </Link>
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:mt-0 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => setConsent({ analytics: false, marketing: false })}
          className="w-full rounded-xl border border-[rgba(99,108,200,0.45)] bg-transparent px-4 py-2.5 text-sm font-semibold text-[#D7DBFF] transition hover:bg-[#1F2138] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] sm:w-auto"
        >
          רק חיוניים
        </button>
        <button
          type="button"
          onClick={() => setConsent({ analytics: true, marketing: true })}
          className="w-full rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] sm:w-auto"
        >
          אישור הכל
        </button>
      </div>
    </section>
  );
}
