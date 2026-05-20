import {
  WEEKDAYS,
  type StructuredOpeningHours,
  type WeekdayKey,
} from "@/lib/availability";

type Props = {
  hours: StructuredOpeningHours;
  /**
   * Optional 0-6 weekday index (0 = Sunday) to highlight the current day.
   * The detail page passes "today" so users see at a glance where they are.
   */
  todayIndex?: number;
  light?: boolean;
};

const TOTAL_BUCKETS = 48;

/**
 * Server-rendered visualization of weekly opening hours.
 *
 * Layout: 7 rows (one per day) × 48 buckets of 30 minutes (covering 00:00
 * through 24:00). Each bucket is either "open" (filled) or "closed"
 * (faded) based on whether the bucket falls inside any structured
 * interval for that day.
 *
 * Inspired by Google's "popular times" visualization but driven entirely
 * by our own data — no third-party calls, no client JS.
 */
export default function HoursHeatmap({ hours, todayIndex, light = false }: Props) {
  const rows = WEEKDAYS.map(({ key, label }, index) => {
    const intervals = hours[key] ?? [];
    const buckets = computeBuckets(intervals);
    const summary = summarizeIntervals(intervals);
    return {
      key,
      label,
      buckets,
      summary,
      isToday: typeof todayIndex === "number" && todayIndex === index,
    };
  });

  const labelWidth = "3.5rem";

  return (
    <div className="space-y-3" dir="rtl">
      <div className={`flex items-center gap-3 text-xs ${light ? "text-[#4F5F58]" : "text-[#9DA3C8]"}`}>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-sm ${
              light
                ? "bg-[linear-gradient(135deg,#0F8F83,#2DD4BF)]"
                : "bg-[linear-gradient(135deg,rgba(45,212,191,0.95),rgba(94,234,212,0.7))]"
            }`}
          />
          פתוח
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-sm ${light ? "bg-[#ECE5DC]" : "bg-[rgba(126,139,230,0.18)]"}`}
          />
          סגור
        </span>
        <span className={`ml-auto text-[10px] uppercase tracking-[0.18em] ${light ? "text-[#7C8B82]" : "text-[#7F89B5]"}`}>
          0–24 שעות
        </span>
      </div>

      <div role="table" aria-label="לוח שעות פעילות שבועי" className="space-y-1.5">
        {rows.map((row) => (
          <div
            key={row.key}
            role="row"
            className={`flex items-center gap-3 rounded-xl px-2 py-1 transition ${
              row.isToday
                ? light
                  ? "bg-[#EAF6EE] ring-1 ring-[#A7D7C5]"
                  : "bg-[rgba(45,212,191,0.07)] ring-1 ring-[rgba(45,212,191,0.28)]"
                : ""
            }`}
          >
            <div
              role="rowheader"
              className={`shrink-0 text-xs font-bold ${
                row.isToday
                  ? light
                    ? "text-[#0F766E]"
                    : "text-white"
                  : light
                    ? "text-[#4F5F58]"
                    : "text-[#C8D0F2]"
              }`}
              style={{ width: labelWidth }}
            >
              {row.label}
              {row.isToday ? (
                <span className={`block text-[9px] font-semibold uppercase tracking-[0.18em] ${light ? "text-[#0F8F83]" : "text-[#5EEAD4]"}`}>
                  היום
                </span>
              ) : null}
            </div>
            <div
              role="cell"
              dir="ltr"
              className="grid flex-1 grid-cols-[repeat(48,minmax(0,1fr))] gap-[2px]"
              aria-label={
                row.summary.length > 0
                  ? `${row.label}: ${row.summary}`
                  : `${row.label}: סגור`
              }
            >
              {row.buckets.map((isOpen, bucketIndex) => (
                <span
                  key={bucketIndex}
                  aria-hidden="true"
                  className={`h-3 rounded-[2px] ${
                    isOpen
                      ? light
                        ? "bg-[linear-gradient(135deg,#0F8F83,#2DD4BF)] shadow-[0_0_8px_rgba(15,143,131,0.18)]"
                        : "bg-[linear-gradient(135deg,rgba(45,212,191,0.95),rgba(94,234,212,0.7))] shadow-[0_0_8px_rgba(45,212,191,0.18)]"
                      : light
                        ? "bg-[#ECE5DC]"
                        : "bg-[rgba(126,139,230,0.16)]"
                  }`}
                />
              ))}
            </div>
            <div
              className={`hidden text-[11px] tabular-nums sm:block ${
                light ? "text-[#4F5F58]" : "text-[#9DA3C8]"
              }`}
              style={{ minWidth: "5.5rem" }}
            >
              {row.summary ? (
                // Numeric runs ("08:00–22:00") get reordered by the BiDi
                // algorithm inside an RTL paragraph, flipping open and close
                // visually. <bdi dir="ltr"> isolates and forces LTR.
                <bdi dir="ltr">{row.summary}</bdi>
              ) : (
                "סגור"
              )}
            </div>
          </div>
        ))}
      </div>

      {/*
        The axis sits inside the RTL parent. Each row has a label (3.5rem,
        rendered at the visual right in RTL) and an optional summary column
        (5.5rem at sm+ and up, rendered at the visual left). To make the
        axis grid align pixel-perfectly with the heatmap grid, we mirror
        those side gutters here. `pe-` corresponds to the label gutter,
        `ps-` corresponds to the summary gutter (only present on sm+).
      */}
      <div
        aria-hidden="true"
        dir="ltr"
        className={`grid grid-cols-[repeat(48,minmax(0,1fr))] gap-[2px] pe-[calc(3.5rem+0.75rem)] ps-0 sm:ps-[calc(5.5rem+0.75rem)] text-[10px] ${
          light ? "text-[#7C8B82]" : "text-[#5B6080]"
        }`}
      >
        {[0, 6, 12, 18].map((hour) => (
          <span
            key={hour}
            className="text-left tabular-nums"
            style={{ gridColumn: `span ${TOTAL_BUCKETS / 4} / span ${TOTAL_BUCKETS / 4}` }}
          >
            {String(hour).padStart(2, "0")}:00
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Convert structured intervals like `[["09:00","17:00"]]` into 48 boolean
 * buckets representing the 30-minute slots from 00:00 to 24:00.
 *
 * If an interval spans midnight (e.g. ["22:00","02:00"]) we wrap it onto
 * the same day's grid for the visual, since the heatmap is a per-day
 * display anyway. This keeps the tiles intuitive without bleeding the
 * stripe into the next day's row.
 */
function computeBuckets(intervals: ReadonlyArray<[string, string]>): boolean[] {
  const buckets = new Array<boolean>(TOTAL_BUCKETS).fill(false);
  for (const [open, close] of intervals) {
    const start = parseClockToBucket(open);
    let end = parseClockToBucket(close);
    if (start === null || end === null) continue;
    if (end <= start) {
      // Interval crosses midnight — split it.
      for (let i = start; i < TOTAL_BUCKETS; i += 1) buckets[i] = true;
      end = Math.min(end, TOTAL_BUCKETS);
      for (let i = 0; i < end; i += 1) buckets[i] = true;
      continue;
    }
    for (let i = start; i < end; i += 1) {
      buckets[i] = true;
    }
  }
  return buckets;
}

function parseClockToBucket(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
  if (hours < 0 || hours > 24 || minutes < 0 || minutes > 59) return null;
  // Snap to the nearest 30-min bucket; cap at 48 (24:00).
  const bucket = Math.min(TOTAL_BUCKETS, hours * 2 + Math.floor(minutes / 30));
  return bucket;
}

function summarizeIntervals(
  intervals: ReadonlyArray<[string, string]>
): string {
  return intervals.map(([open, close]) => `${open}–${close}`).join(" · ");
}

export type { WeekdayKey };
