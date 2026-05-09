"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";

export type LiveSubmissionItem = {
  id: string;
  /** Lowercased searchable haystack: name + phone + category + details + neighborhood. */
  searchKey: string;
  /** The fully-rendered RSC card. The client wrapper just toggles visibility. */
  node: ReactNode;
};

type Props = {
  items: ReadonlyArray<LiveSubmissionItem>;
  /** From the URL — seeds the input on first mount. */
  initialQuery: string;
  /** Pre-built link used by the empty-state "clear search" button. Includes
   *  the active token + status; the client just appends `?q=` empty. */
  clearHref: string;
  /** Status filter the page is currently in, used in the empty-state copy. */
  statusLabel: string;
};

/**
 * Client wrapper around the server-rendered submission cards. The full
 * list is rendered RSC-side and handed to us as React nodes — we never
 * re-render the cards ourselves. We just maintain a search input,
 * filter the items in memory, and toggle which nodes are visible.
 *
 * The URL query string `?q=...` is updated via History.replaceState so
 * the search is shareable / bookmarkable but doesn't trigger a server
 * round-trip on every keystroke.
 */
export default function LiveSubmissionsList({
  items,
  initialQuery,
  clearHref,
  statusLabel,
}: Props) {
  const [query, setQuery] = useState(initialQuery);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (needle.length === 0) {
      return items;
    }
    return items.filter((item) => item.searchKey.includes(needle));
  }, [items, query]);

  // Reflect the live query in the URL without navigating. We deliberately
  // skip the very first effect when initialQuery already matches — the
  // server already rendered with the right URL.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const trimmed = query.trim();
    const sp = new URLSearchParams(window.location.search);
    const before = sp.get("q") ?? "";
    if (trimmed === before) {
      return;
    }
    if (trimmed.length > 0) {
      sp.set("q", trimmed);
    } else {
      sp.delete("q");
    }
    const next = `${window.location.pathname}?${sp.toString()}`;
    window.history.replaceState(null, "", next);
  }, [query]);

  const totalLabel = `${filtered.length.toLocaleString("he-IL")} מתוך ${items.length.toLocaleString("he-IL")}`;
  const showClear = query.trim().length > 0;

  return (
    <div className="mb-4 space-y-3">
      <div
        role="search"
        aria-label="חיפוש בפניות"
        className="flex flex-wrap items-center gap-2"
      >
        <label className="sr-only" htmlFor="admin-submissions-search">
          חיפוש בפניות
        </label>
        <input
          id="admin-submissions-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="חיפוש לפי שם, טלפון, קטגוריה, שכונה..."
          className="min-w-[14rem] flex-1 rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#161728] px-3 py-1.5 text-xs text-[#EEF0FF] placeholder:text-[#5B6080] focus:border-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          autoComplete="off"
          spellCheck={false}
        />
        {showClear ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#161728] px-3 py-1.5 text-xs font-medium text-[#9DA3C8] transition hover:text-[#EEF0FF]"
          >
            נקה
          </button>
        ) : null}
        <span className="text-xs text-[#5B6080]" aria-live="polite">
          {totalLabel}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] px-5 py-12 text-center">
          <p className="text-base leading-7 text-[#9DA3C8]">
            לא נמצאו פניות שמתאימות לחיפוש
            {statusLabel !== "הכל" ? ` במצב "${statusLabel}"` : ""}.
          </p>
          <a
            href={clearHref}
            className="mt-3 inline-flex rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.18)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            איפוס סינון
          </a>
        </div>
      ) : (
        <ul
          className="mx-auto max-w-4xl space-y-4"
          aria-label="פניות הצטרפות"
        >
          {filtered.map((item) => (
            <li key={item.id}>{item.node}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
