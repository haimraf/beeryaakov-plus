"use client";

import { useHomeSearchControls } from "@/components/home/home-search-controls-context";
import PublicIcon from "@/components/shared/public-icon";
import { trackFunnelEvent } from "@/lib/funnel-events";
import type { VisibleCategory } from "@/lib/categories";

type Props = {
  visibleCategories: VisibleCategory[];
};

/**
 * Category shortcut chips on the homepage. Clicking a chip applies the
 * category filter on the homepage search island and scrolls to results,
 * mirroring the "פתוחים עכשיו" scroll-to-results behavior.
 *
 * If the controls context isn't available (e.g. the section is rendered
 * outside the search island), the chips gracefully fall back to navigating
 * to `/category/[slug]`.
 */
export default function ResidentCategoriesSection({ visibleCategories }: Props) {
  const controls = useHomeSearchControls();

  if (visibleCategories.length === 0) {
    return null;
  }

  const selectedCategory = controls?.selectedCategory ?? "";

  const handleClick = (category: VisibleCategory) => {
    if (!controls) return;
    controls.setSelectedCategory(category.name);
    // Don't combine with an unrelated "open now" filter — the chip is the
    // primary intent. Quick searches behave the same way.
    if (controls.openNowOnly) {
      controls.setOpenNowOnly(false);
    }
trackFunnelEvent("quick_search_click", {
  query: category.name,
  category: category.name,
  source: "homepage",
});
    controls.scrollToResultsArea();
  };

  return (
    <section
      className="space-y-5 rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_16px_38px_rgba(90,64,28,0.07)]"
      aria-labelledby="categories-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#0F766E]">
            קטגוריות לתושבים
          </p>
          <h2
            id="categories-title"
            className="text-xl font-black text-[#14231E]"
          >
            מה מחפשים בדרך כלל?
          </h2>
          <p className="text-sm text-[#5C6B64]">
            קטגוריות נפוצות שעוזרות להגיע מהר לעסק או שירות מתאים.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {visibleCategories.map((category) => {
          const isActive = selectedCategory === category.name;
          const commonClass = `group rounded-2xl border px-3 py-2.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] ${
            isActive
              ? "border-[#0F8F83] bg-[#ECFBF8] text-[#14231E] shadow-[0_8px_18px_rgba(15,143,131,0.14)]"
              : "border-[#E8DDD0] bg-[#FBF7EF] text-[#4F5F58] hover:-translate-y-0.5 hover:border-[#0F8F83] hover:bg-[#F5FBF7] hover:text-[#14231E]"
          }`;

          // Fallback path: if no controls (rendered outside the island),
          // chip behaves as a link to the dedicated category page.
          if (!controls) {
            return (
              <a
                key={category.slug}
                href={`/category/${category.slug}`}
                className={commonClass}
                aria-current={isActive ? "true" : undefined}
              >
                <ChipBody category={category} isActive={isActive} />
              </a>
            );
          }

          return (
            <button
              key={category.slug}
              type="button"
              onClick={() => handleClick(category)}
              className={`${commonClass} text-right`}
              aria-pressed={isActive}
            >
              <ChipBody category={category} isActive={isActive} />
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ChipBody({
  category,
  isActive,
}: {
  category: VisibleCategory;
  isActive: boolean;
}) {
  return (
    <>
      <span
        className={`flex items-center gap-1.5 text-[11px] transition ${
          isActive
            ? "text-[#0F766E]"
            : "text-[#7D6D55] group-hover:text-[#0F766E]"
        }`}
      >
        <PublicIcon name="tags" className="h-3.5 w-3.5" />
        קטגוריה
      </span>
      <span className="mt-0.5 block text-base">{category.name}</span>
    </>
  );
}
