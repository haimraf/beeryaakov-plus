"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import PublicIcon from "@/components/shared/public-icon";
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
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[rgba(126,139,230,0.24)] bg-[linear-gradient(145deg,rgba(20,24,43,0.96),rgba(9,12,25,0.97))] p-3 text-right shadow-[0_18px_52px_rgba(0,0,0,0.42),0_0_0_1px_rgba(255,255,255,0.03)] backdrop-blur-xl sm:bottom-5 sm:p-4"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(45,212,191,0.48),rgba(139,92,246,0.34),transparent)]"
      />
      <div className="grid gap-3 sm:grid-cols-[auto_1fr_auto] sm:items-center">
        <span className="hidden h-10 w-10 items-center justify-center rounded-xl border border-[rgba(45,212,191,0.24)] bg-[rgba(45,212,191,0.08)] text-[#5EEAD4] sm:inline-flex">
          <PublicIcon name="shield-check" className="h-4 w-4" />
        </span>
        <p className="text-xs leading-6 text-[#C8D0F2] sm:text-sm sm:leading-7">
          אנחנו משתמשים בקובצי Cookies חיוניים כדי שהאתר יפעל. אם תאשרו, נשתמש
          גם ב‑Google Analytics להבנת השימוש באתר וב‑Meta Pixel למדידת קמפיינים
          עתידיים. האתר הוא יוזמה פרטית ועצמאית, לא אתר רשמי של העירייה.{" "}
          <Link
            href="/privacy"
            className="font-semibold text-[#5EEAD4] underline decoration-[rgba(45,212,191,0.38)] underline-offset-4 transition hover:text-[#CCFFFA] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            למידע נוסף
          </Link>
        </p>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={() => setConsent({ analytics: false, marketing: false })}
            className="min-h-10 rounded-xl border border-[rgba(126,139,230,0.32)] bg-white/[0.035] px-3.5 py-2 text-sm font-semibold text-[#D7DBFF] transition hover:border-[rgba(175,192,255,0.58)] hover:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111529] sm:w-auto"
          >
            רק חיוניים
          </button>
          <button
            type="button"
            onClick={() => setConsent({ analytics: true, marketing: true })}
            className="min-h-10 rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-3.5 py-2 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(79,111,232,0.2)] transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111529] sm:w-auto"
          >
            אישור הכל
          </button>
        </div>
      </div>
    </section>
  );
}
