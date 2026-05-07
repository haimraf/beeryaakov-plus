"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const storageKey = "byplus-privacy-notice-accepted";
const changeEventName = "byplus-privacy-notice-change";

function getSnapshot() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem(storageKey) !== "true";
}

function getServerSnapshot() {
  return false;
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(changeEventName, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(changeEventName, onStoreChange);
  };
}

export default function PrivacyBanner() {
  const isVisible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!isVisible) {
    return null;
  }

  return (
    <section
      aria-label="הודעת פרטיות"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border border-[rgba(99,108,200,0.35)] bg-[#161728]/95 p-4 text-right shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:bottom-5 sm:flex sm:items-center sm:justify-between sm:gap-4"
    >
      <p className="text-sm leading-7 text-[#D7DBFF]">
        אנחנו משתמשים במידע שתשלחו בטפסים כדי לחזור אליכם ולבנות את הנבחרת המקומית
        של BY+. האתר הוא יוזמה פרטית ועצמאית, לא אתר רשמי של העירייה.{" "}
        <Link
          href="/privacy"
          className="font-semibold text-[#2DD4BF] underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
        >
          למידע נוסף
        </Link>
      </p>
      <button
        type="button"
        onClick={() => {
          window.localStorage.setItem(storageKey, "true");
          window.dispatchEvent(new Event(changeEventName));
        }}
        className="mt-3 w-full rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] sm:mt-0 sm:w-auto"
      >
        הבנתי
      </button>
    </section>
  );
}
