# SEO Experiment Log

## 2026-07-29 — Super-Pharm Beer Yaakov metadata

**Status:** Closed 2026-12-27, no effect

**Objective:** Improve the search result snippet for the local query `סופר פארם באר יעקב` without changing the business card's H1, content, schema, canonical, or links.

### Baseline

- **GSC query + page, 2026-06-30 to 2026-07-27:** `סופר פארם באר יעקב` → `/business/super-pharm-beer-yaakov`: 0 clicks, 551 impressions, 0% CTR, position 9.54.
- **GSC page, same range:** `/business/super-pharm-beer-yaakov`: 0 clicks, 1,108 impressions, 0% CTR, position 9.61.

### Change under test

- **Title:** `סופר־פארם באר יעקב | קניון, כתובת וטלפון`
- **Description:** `סניף סופר־פארם בקניון באר יעקב, שא נס 17. בעמוד תמצאו טלפון, ניווט ושעות פעילות. מומלץ לוודא מול הסניף לפני הגעה.`

### Scope and measurement

- Applies only to `super-pharm-beer-yaakov`.
- No change to the H1, page content, structured data, canonical, or links.
- Recheck Google Search Console after 28 days against this baseline.

### Result (read in Search Console on 2026-12-27)

- **2026-06-30 to 2026-07-27 (before):** 0 clicks, 1.11K impressions, position 9.6.
- **2026-07-30 to 2026-08-26 (after):** 1 click, 1.26K impressions, position 9.8.
- **2026-09-26 to 2026-12-25:** 1 click, 2,594 impressions, position 11.4.
- The new title brought no measurable change. It stays in place, and the page is not a priority.

## 2026-12-27 — Beer Yaakov public library title and card text

**Status:** Running

**Objective:** Answer "where is the library and when is it open" in the search result. Google's own place box showed a different address from the municipality's contact page on 2026-12-27.

### Baseline

- **2026-11-28 to 2026-12-25:** `/business/beer-yaakov-public-library`: 4 clicks, 638 impressions, 0.6% CTR, position 7.8.
- **2026-09-26 to 2026-12-25:** 14 clicks, 1,860 impressions, 0.8% CTR, position 8.5.

### Change under test

- **Title (code, this page only):** `ספריית באר יעקב | החושן 5, שעות פתיחה וטלפון`
- **Card text (database, also the meta description):** `הספרייה העירונית ברחוב החושן 5, צמוד לבית ספר אמירים. השאלת ספרים לילדים ולמבוגרים. ביום שני פתוח רק למבוגרים, וביום חמישי רק לילדים.`
- The card's opening hours and link were corrected earlier the same day, so all of these are measured together.

### Measurement

- Recheck on 2027-01-31: 2027-01-01 to 2027-01-28 against the 28-day baseline.
- 10 clicks or more is a success. If it does not work, stop testing titles.

## 2026-12-27 — Shared title fix on 90 business cards

**Status:** Done. A cleanup, not an experiment

- Card titles ended with the brand twice, and on 8 cards the city was repeated. Each title now carries both once.
- The library and Super-Pharm titles did not change. This landed on the same day as the library change, so keep it in mind when comparing the library with other cards on 2027-01-31.

## 2026-12-29 — Shared title fix on category pages

**Status:** Prepared, not live. A cleanup, not an experiment

- Category titles ended with the brand twice, the same fault that was fixed on the cards on 2026-12-27. The title now comes from `lib/seo/category-title.ts` and leaves the brand to the root layout.
- Category names, headings, descriptions, links and structured data do not change.
- **Library experiment:** no effect expected. The library is listed under `שימושי בעיר`, which has no category page, and from 2026-09-26 to 2026-12-26 no category page appeared in Search Console for a query about the library.
