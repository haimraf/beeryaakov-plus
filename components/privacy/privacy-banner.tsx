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
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-3 text-right shadow-[0_18px_52px_rgba(90,64,28,0.12),0_0_0_1px_rgba(232,221,208,0.5)] backdrop-blur-xl sm:bottom-5 sm:p-4"
    >
      <div className="grid gap-3 sm:grid-cols-[auto_1fr_auto] sm:items-center">
        <span className="hidden h-10 w-10 items-center justify-center rounded-xl border border-[#DDE9DF] bg-[#F2FAF8] text-[#0F8F83] sm:inline-flex">
          <PublicIcon name="shield-check" className="h-4 w-4" />
        </span>
        <p className="text-xs leading-6 text-[#4F5F58] sm:text-sm sm:leading-7">
          אנחנו משתמשים בקובצי Cookies חיוניים כדי שהאתר יפעל. אם תאשרו, נשתמש
          גם ב‑Google Analytics להבנת השימוש באתר וב‑Meta Pixel למדידת קמפיינים
          עתידיים. האתר הוא יוזמה פרטית ועצמאית, לא אתר רשמי של העירייה.{" "}
          <Link
            href="/privacy"
            className="font-semibold text-[#0F766E] underline decoration-[rgba(15,118,110,0.3)] underline-offset-4 transition hover:text-[#0B5C56] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
          >
            למידע נוסף
          </Link>
        </p>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={() => setConsent({ analytics: false, marketing: false })}
            className="min-h-10 rounded-xl border border-[#E8DDD0] bg-[#F5FBF7] px-3.5 py-2 text-sm font-semibold text-[#4F5F58] transition hover:border-[#DDE9DF] hover:bg-[#E8F5EE] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] sm:w-auto"
          >
            רק חיוניים
          </button>
          <button
            type="button"
            onClick={() => setConsent({ analytics: true, marketing: true })}
            className="min-h-10 rounded-xl bg-[#0F8F83] px-3.5 py-2 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(15,143,131,0.15)] transition hover:bg-[#0D7A70] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] sm:w-auto"
          >
            אישור הכל
          </button>
        </div>
      </div>
    </section>
  );
}
