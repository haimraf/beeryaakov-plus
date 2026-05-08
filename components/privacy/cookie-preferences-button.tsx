"use client";

import { clearConsent } from "@/lib/consent";

export default function CookiePreferencesButton() {
  return (
    <button
      type="button"
      onClick={clearConsent}
      className="font-semibold text-[#2DD4BF] underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
    >
      פתחו שוב את חלון הבחירה
    </button>
  );
}
