"use client";

type SearchFormProps = {
  query: string;
  selectedCategoryLabel?: string;
  openNowOnly: boolean;
  resultCount: number;
  showOpenNowFilter?: boolean;
  onQueryChange: (value: string) => void;
  onOpenNowOnlyChange: (value: boolean) => void;
  onClearFilters: () => void;
};

export default function SearchForm({
  query,
  selectedCategoryLabel,
  openNowOnly,
  resultCount,
  showOpenNowFilter = true,
  onQueryChange,
  onOpenNowOnlyChange,
  onClearFilters,
}: SearchFormProps) {
  const hasFilters =
    query.trim().length > 0 ||
    (showOpenNowFilter && openNowOnly) ||
    Boolean(selectedCategoryLabel);

  return (
    <form className="space-y-4" onSubmit={(event) => event.preventDefault()} role="search">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <label className="block text-base font-semibold text-[#EEF0FF]" htmlFor="byplus-search">
            מי ראוי להיכנס לנבחרת של באר יעקב?
          </label>
          <span className="rounded-full border border-[rgba(45,212,191,0.24)] bg-[rgba(45,212,191,0.12)] px-2.5 py-1 text-xs font-semibold text-[#5DE8D5] shadow-[0_8px_20px_rgba(45,212,191,0.15)]">
            {hasFilters ? `${resultCount} תוצאות` : "נבחרת המייסדים"}
          </span>
        </div>
        <p className="text-sm leading-6 text-[#9DA3C8]">
          חפשו עסק, שירות או בעל מקצוע — ואם הוא עדיין לא מופיע, המליצו עליו
          כמועמד לנבחרת.
        </p>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-[rgba(99,108,200,0.3)] bg-[rgba(17,18,33,0.78)] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition focus-within:border-[#4F6FE8] focus-within:ring-2 focus-within:ring-[rgba(79,111,232,0.24)]">
        <input
          id="byplus-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="לדוגמה: קפה, טכנאי מזגנים, אופטיקה, פילאטיס..."
          className="min-w-0 flex-1 bg-transparent text-base text-[#EEF0FF] placeholder:text-[#5B6080] focus:outline-none"
        />

        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            className="rounded-full border border-[rgba(99,108,200,0.3)] bg-[rgba(28,30,51,0.82)] px-3 py-1 text-sm text-[#9DA3C8] transition hover:border-[rgba(99,108,200,0.5)] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33]"
            aria-label="ניקוי שדה החיפוש"
          >
            נקה
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        {showOpenNowFilter ? (
          <label className="inline-flex items-center gap-2 rounded-full border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-[#9DA3C8] shadow-sm has-checked:border-[#2DD4BF] has-checked:text-[#2DD4BF]">
            <input
              type="checkbox"
              checked={openNowOnly}
              onChange={(event) => onOpenNowOnlyChange(event.target.checked)}
              className="h-4 w-4 accent-teal-600 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
            />
            <span>פתוחים עכשיו</span>
          </label>
        ) : null}

        {selectedCategoryLabel ? (
          <span className="rounded-full border border-[rgba(79,111,232,0.3)] bg-[rgba(79,111,232,0.1)] px-3 py-2 text-[#4F6FE8]">
            קטגוריה: {selectedCategoryLabel}
          </span>
        ) : null}

        {hasFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-full px-3 py-2 text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
          >
            איפוס חיפוש
          </button>
        ) : null}
      </div>
    </form>
  );
}
