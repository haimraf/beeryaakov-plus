"use client";

import { useMemo, useState, type ReactNode } from "react";

export type LiveRow = { id: string; searchKey: string; node: ReactNode };

type Props = {
  rows: ReadonlyArray<LiveRow>;
  initialQuery: string;
  label: string;
  placeholder: string;
  emptyText: string;
};

/** Search box over short server-rendered rows. Filtering is in memory. */
export default function LiveRowList({
  rows,
  initialQuery,
  label,
  placeholder,
  emptyText,
}: Props) {
  const [query, setQuery] = useState(initialQuery);
  const needle = query.trim().toLowerCase();
  const visible = useMemo(
    () => (needle ? rows.filter((row) => row.searchKey.includes(needle)) : rows),
    [needle, rows]
  );

  return (
    <div className="space-y-3">
      <div role="search" className="flex items-center gap-3">
        <input
          type="search"
          aria-label={label}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          className="min-h-11 w-full min-w-0 flex-1 rounded-xl border border-[rgba(99,108,200,0.35)] bg-[#161728] px-4 py-2 text-base text-[#EEF0FF] placeholder:text-[#9DA3C8] focus:border-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
        />
        <span aria-live="polite" className="shrink-0 text-sm text-[#9DA3C8]">
          {visible.length === rows.length
            ? rows.length
            : `${visible.length} מתוך ${rows.length}`}
        </span>
      </div>
      {visible.length === 0 ? (
        <p className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] px-5 py-8 text-center text-base text-[#9DA3C8]">
          {emptyText}
        </p>
      ) : (
        <ul
          aria-label={label}
          className="divide-y divide-[rgba(99,108,200,0.16)] overflow-hidden rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728]"
        >
          {visible.map((row) => (
            <li key={row.id}>{row.node}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
