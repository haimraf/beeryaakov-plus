"use client";

import { useCallback, useEffect, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";

type AdminAnalyticsRefreshProps = {
  loadedAt: string;
};

export default function AdminAnalyticsRefresh({
  loadedAt,
}: AdminAnalyticsRefreshProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const loadedAtLabel = useMemo(() => formatLoadedAt(loadedAt), [loadedAt]);

  const refresh = useCallback(() => {
    startTransition(() => {
      router.refresh();
    });
  }, [router]);

  useEffect(() => {
    const refreshOnFocus = () => refresh();
    const refreshOnVisible = () => {
      if (document.visibilityState === "visible") {
        refresh();
      }
    };

    window.addEventListener("focus", refreshOnFocus);
    document.addEventListener("visibilitychange", refreshOnVisible);
    return () => {
      window.removeEventListener("focus", refreshOnFocus);
      document.removeEventListener("visibilitychange", refreshOnVisible);
    };
  }, [refresh]);

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-[#9DA3C8]">
      <span>עודכן: {loadedAtLabel}</span>
      <button
        type="button"
        onClick={refresh}
        className="rounded-full border border-[rgba(99,108,200,0.32)] bg-[#111220] px-3 py-1 font-semibold text-[#EEF0FF] transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#080C18]"
      >
        {isPending ? "מרענן..." : "רענון נתונים"}
      </button>
    </div>
  );
}

function formatLoadedAt(loadedAt: string): string {
  const date = new Date(loadedAt);
  if (Number.isNaN(date.getTime())) {
    return loadedAt;
  }

  return new Intl.DateTimeFormat("he-IL", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}
