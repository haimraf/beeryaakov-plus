"use client";

import PublicIcon from "@/components/shared/public-icon";

type SearchFormProps = {
  query: string;
  selectedCategoryLabel?: string;
  openNowOnly: boolean;
  resultCount: number;
  showOpenNowFilter?: boolean;
  onQueryChange: (value: string) => void;
  onOpenNowOnlyChange: (value: boolean) => void;
  onClearFilters: () => void;
  // Fired when the user presses Enter / the mobile Search key. Lets the
  // parent jump to the results area without forcing a page navigation.
  onSubmitSearch?: () => void;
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
  onSubmitSearch,
}: SearchFormProps) {
  const hasFilters =
    query.trim().length > 0 ||
    (showOpenNowFilter && openNowOnly) ||
    Boolean(selectedCategoryLabel);

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        // Drop the mobile keyboard so the upcoming scroll actually lands
        // visibly — otherwise the keyboard covers half the viewport.
        if (typeof document !== "undefined") {
          const active = document.activeElement;
          if (active instanceof HTMLElement) {
            active.blur();
          }
        }
        onSubmitSearch?.();
      }}
      role="search"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <label className="block text-lg font-black text-[#F8FAFC]" htmlFor="byplus-search">
            מה מחפשים בבאר יעקב?
          </label>
          <span className="rounded-full border border-[rgba(34,230,210,0.38)] bg-[linear-gradient(135deg,rgba(20,184,166,0.24),rgba(99,102,241,0.2))] px-3 py-1 text-xs font-semibold text-[#CCFFFA] shadow-[0_10px_30px_rgba(20,184,166,0.2)]">
            {hasFilters ? `${resultCount} תוצאות` : "המאגר המקומי"}
          </span>
        </div>
        <p className="text-sm leading-6 text-[#9DA3C8]">
          חפשו עסק, שירות או בעל מקצוע. אם הוא עדיין לא מופיע, אפשר להמליץ עליו
          ונבדוק אם מתאים למאגר.
        </p>
      </div>

      <div className="group relative flex items-center gap-2.5 rounded-2xl border border-[rgba(99,102,241,0.38)] bg-[linear-gradient(150deg,rgba(13,22,43,0.92),rgba(18,30,58,0.82))] px-3.5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_34px_rgba(5,9,20,0.4)] backdrop-blur-xl transition focus-within:-translate-y-0.5 focus-within:border-[#22E6D2] focus-within:ring-2 focus-within:ring-[rgba(34,230,210,0.3)] sm:px-4">
        <span className="pointer-events-none absolute inset-y-2 right-3 w-px bg-gradient-to-b from-transparent via-[rgba(99,102,241,0.45)] to-transparent" />
        <PublicIcon
          name="search"
          className="h-5 w-5 shrink-0 text-[#2DD4BF]"
        />
        <input
          id="byplus-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="לדוגמה: קפה, טכנאי מזגנים, אופטיקה, פילאטיס..."
          className="min-w-0 flex-1 bg-transparent text-lg text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none"
        />

        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            className="rounded-full border border-[rgba(99,102,241,0.45)] bg-[rgba(8,17,34,0.88)] px-3 py-1 text-sm text-[#C7D2FE] transition hover:border-[#22E6D2] hover:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#22E6D2] focus:ring-offset-2 focus:ring-offset-[#081122]"
            aria-label="ניקוי שדה החיפוש"
          >
            נקה
          </button>
        ) : null}
      </div>

      <p className="flex items-start gap-1.5 text-xs leading-5 text-[#7C8499]">
        <PublicIcon
          name="sparkles"
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[rgba(45,212,191,0.7)]"
        />
        <span>
          טיפ קטן: כתבו מה אתם מחפשים ולחצו Enter במחשב או חיפוש במקלדת הנייד
          כדי לקפוץ לתוצאות.
        </span>
      </p>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        {showOpenNowFilter ? (
          <label
            className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-2.5 py-1.5 text-[#9DA3C8] shadow-sm has-checked:border-[#2DD4BF] has-checked:text-[#2DD4BF]"
            title="מציג רק עסקים עם שעות מובנות שנמצאו פתוחים כרגע"
          >
            <input
              type="checkbox"
              checked={openNowOnly}
              onChange={(event) => onOpenNowOnlyChange(event.target.checked)}
              className="h-4 w-4 accent-teal-600 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
              aria-label="הצג רק עסקים עם שעות מובנות שנמצאו פתוחים כרגע"
            />
            <PublicIcon name="clock" className="h-3.5 w-3.5" />
            <span>פתוחים עכשיו</span>
          </label>
        ) : null}

        {selectedCategoryLabel ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(79,111,232,0.3)] bg-[rgba(79,111,232,0.1)] px-2.5 py-1.5 text-[#4F6FE8]">
            <PublicIcon name="tags" className="h-3.5 w-3.5" />
            קטגוריה: {selectedCategoryLabel}
          </span>
        ) : null}

        {hasFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-full px-2.5 py-1.5 text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
          >
            איפוס חיפוש
          </button>
        ) : null}
      </div>

      {showOpenNowFilter && openNowOnly ? (
        <p className="text-xs leading-5 text-[#7C8499]">
          הסינון מבוסס על שעות שנבדקו והוזנו במערכת. מומלץ לוודא מול העסק לפני
          הגעה.
        </p>
      ) : null}
    </form>
  );
}
