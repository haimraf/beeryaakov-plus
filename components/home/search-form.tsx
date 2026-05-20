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
          <label className="block text-lg font-black text-[#14231E]" htmlFor="byplus-search">
            מה מחפשים בבאר יעקב?
          </label>
          <span className="rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-3 py-1 text-xs font-semibold text-[#0F766E] shadow-[0_8px_20px_rgba(15,143,131,0.08)]">
            {hasFilters ? `${resultCount} תוצאות` : "המאגר המקומי"}
          </span>
        </div>
        <p className="text-sm leading-6 text-[#5C6B64]">
          חפשו עסק, שירות או בעל מקצוע. אם הוא עדיין לא מופיע, אפשר להמליץ עליו
          ונבדוק אם מתאים למאגר.
        </p>
      </div>

      <div className="group relative flex items-center gap-2.5 rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-3.5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_14px_30px_rgba(90,64,28,0.09)] transition focus-within:-translate-y-0.5 focus-within:border-[#0F8F83] focus-within:ring-2 focus-within:ring-[rgba(15,143,131,0.22)] sm:px-4">
        <span className="pointer-events-none absolute inset-y-2 right-3 w-px bg-gradient-to-b from-transparent via-[#DDE9DF] to-transparent" />
        <PublicIcon
          name="search"
          className="h-5 w-5 shrink-0 text-[#0F8F83]"
        />
        <input
          id="byplus-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="לדוגמה: קפה, טכנאי מזגנים, אופטיקה, פילאטיס..."
          className="min-w-0 flex-1 bg-transparent text-lg text-[#14231E] placeholder:text-[#8A958F] focus:outline-none"
        />

        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            className="rounded-full border border-[#E8DDD0] bg-[#FBF7EF] px-3 py-1 text-sm text-[#4F5F58] transition hover:border-[#0F8F83] hover:text-[#14231E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
            aria-label="ניקוי שדה החיפוש"
          >
            נקה
          </button>
        ) : null}
      </div>

      <p className="flex items-start gap-1.5 text-xs leading-5 text-[#6A766F]">
        <PublicIcon
          name="sparkles"
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F8F83]"
        />
        <span>
          טיפ קטן: כתבו מה אתם מחפשים ולחצו Enter במחשב או חיפוש במקלדת הנייד
          כדי לקפוץ לתוצאות.
        </span>
      </p>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        {showOpenNowFilter ? (
          <label
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DDD0] bg-[#FBF7EF] px-2.5 py-1.5 text-[#4F5F58] shadow-sm has-checked:border-[#0F8F83] has-checked:bg-[#F5FBF7] has-checked:text-[#0F766E]"
            title="מציג רק עסקים עם שעות מובנות שנמצאו פתוחים כרגע"
          >
            <input
              type="checkbox"
              checked={openNowOnly}
              onChange={(event) => onOpenNowOnlyChange(event.target.checked)}
              className="h-4 w-4 accent-teal-700 focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
              aria-label="הצג רק עסקים עם שעות מובנות שנמצאו פתוחים כרגע"
            />
            <PublicIcon name="clock" className="h-3.5 w-3.5" />
            <span>פתוחים עכשיו</span>
          </label>
        ) : null}

        {selectedCategoryLabel ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2.5 py-1.5 text-[#0F766E]">
            <PublicIcon name="tags" className="h-3.5 w-3.5" />
            קטגוריה: {selectedCategoryLabel}
          </span>
        ) : null}

        {hasFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-full px-2.5 py-1.5 text-[#5C6B64] underline decoration-[#D9CDBB] underline-offset-4 transition hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
          >
            איפוס חיפוש
          </button>
        ) : null}
      </div>

      {showOpenNowFilter && openNowOnly ? (
        <p className="text-xs leading-5 text-[#6A766F]">
          הסינון מבוסס על שעות שנבדקו והוזנו במערכת. מומלץ לוודא מול העסק לפני
          הגעה.
        </p>
      ) : null}
    </form>
  );
}
