"use client";

import { useId, useMemo, useState } from "react";

import HoursHeatmap from "@/components/shared/hours-heatmap";
import {
  WEEKDAYS,
  type StructuredOpeningHours,
  type WeekdayKey,
} from "@/lib/availability";

type IntervalRow = {
  uid: string;
  open: string;
  close: string;
};

type DayState = Record<WeekdayKey, IntervalRow[]>;

type Props = {
  defaultValue: StructuredOpeningHours | null;
  disabled?: boolean;
};

const WEEKDAY_KEYS: WeekdayKey[] = WEEKDAYS.map(({ key }) => key);
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
// 15-minute snap. Native time inputs honor `step` for spinner controls and
// invalidate ad-hoc values that don't align with the step.
const TIME_STEP_SECONDS = 900;
const SUN_THU_INTERVAL: [string, string] = ["08:00", "22:00"];
const FRIDAY_INTERVAL: [string, string] = ["08:00", "15:00"];
const NEW_INTERVAL_DEFAULT: [string, string] = ["09:00", "17:00"];
const SECOND_INTERVAL_DEFAULT: [string, string] = ["16:00", "20:00"];

let uidCounter = 0;
function nextUid(): string {
  uidCounter += 1;
  return `hours-row-${uidCounter}`;
}

function makeRow(open: string, close: string): IntervalRow {
  return { uid: nextUid(), open, close };
}

function fromStructured(value: StructuredOpeningHours | null): DayState {
  return WEEKDAY_KEYS.reduce<DayState>((acc, key) => {
    const intervals = value?.[key] ?? [];
    acc[key] = intervals.map(([open, close]) => makeRow(open, close));
    return acc;
  }, {} as DayState);
}

function toStructured(state: DayState): StructuredOpeningHours {
  const result: StructuredOpeningHours = {};
  for (const key of WEEKDAY_KEYS) {
    result[key] = state[key].map((row) => [row.open, row.close]);
  }
  return result;
}

function timeToMinutes(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

type IntervalErrorType = "format" | "zero" | "order" | "overlap";

type IntervalIssue = {
  type: IntervalErrorType;
  message: string;
};

const ISSUE_MESSAGE: Record<IntervalErrorType, string> = {
  format: "פורמט שעה לא תקין (HH:MM)",
  zero: "שעת סיום זהה לשעת ההתחלה",
  order: "שעת הסיום צריכה להיות אחרי שעת ההתחלה",
  overlap: "טווח חופף לטווח אחר באותו יום",
};

function intervalToRanges(open: string, close: string): Array<[number, number]> {
  const o = timeToMinutes(open);
  const c = timeToMinutes(close);
  if (o === c) return [];
  if (c > o) return [[o, c]];
  // Overnight: split into [open, 1440] and [0, close]
  return [
    [o, 1440],
    [0, c],
  ];
}

function rangesOverlap(a: Array<[number, number]>, b: Array<[number, number]>): boolean {
  for (const [aStart, aEnd] of a) {
    for (const [bStart, bEnd] of b) {
      if (aStart < bEnd && bStart < aEnd) return true;
    }
  }
  return false;
}

function validateDay(rows: IntervalRow[]): Map<string, IntervalIssue> {
  const issues = new Map<string, IntervalIssue>();
  const validRanges: Array<{ uid: string; ranges: Array<[number, number]> }> = [];

  for (const row of rows) {
    if (!TIME_PATTERN.test(row.open) || !TIME_PATTERN.test(row.close)) {
      issues.set(row.uid, { type: "format", message: ISSUE_MESSAGE.format });
      continue;
    }
    if (row.open === row.close) {
      issues.set(row.uid, { type: "zero", message: ISSUE_MESSAGE.zero });
      continue;
    }
    const ranges = intervalToRanges(row.open, row.close);
    validRanges.push({ uid: row.uid, ranges });
  }

  for (let i = 0; i < validRanges.length; i += 1) {
    for (let j = i + 1; j < validRanges.length; j += 1) {
      const a = validRanges[i];
      const b = validRanges[j];
      if (rangesOverlap(a.ranges, b.ranges)) {
        if (!issues.has(b.uid)) {
          issues.set(b.uid, { type: "overlap", message: ISSUE_MESSAGE.overlap });
        }
      }
    }
  }

  return issues;
}

function isOvernight(open: string, close: string): boolean {
  if (!TIME_PATTERN.test(open) || !TIME_PATTERN.test(close)) return false;
  return timeToMinutes(close) < timeToMinutes(open);
}

function buildDaySummary(rows: IntervalRow[]): string {
  if (rows.length === 0) return "סגור";
  return rows.map((row) => `${row.open}–${row.close}`).join(" · ");
}

function applyIntervalToDays(
  state: DayState,
  days: WeekdayKey[],
  interval: [string, string]
): DayState {
  const next = { ...state };
  for (const day of days) {
    next[day] = [makeRow(interval[0], interval[1])];
  }
  return next;
}

export default function StructuredHoursEditor({ defaultValue, disabled }: Props) {
  const [state, setState] = useState<DayState>(() => fromStructured(defaultValue));
  const reactId = useId();

  const issuesByDay = useMemo(() => {
    const all = new Map<WeekdayKey, Map<string, IntervalIssue>>();
    for (const key of WEEKDAY_KEYS) {
      all.set(key, validateDay(state[key]));
    }
    return all;
  }, [state]);

  const hasErrors = useMemo(
    () =>
      WEEKDAY_KEYS.some((key) => (issuesByDay.get(key)?.size ?? 0) > 0),
    [issuesByDay]
  );

  const structured = useMemo(() => toStructured(state), [state]);
  const json = useMemo(() => JSON.stringify(structured), [structured]);
  const heatmapValue = useMemo<StructuredOpeningHours>(
    () =>
      WEEKDAY_KEYS.reduce<StructuredOpeningHours>((acc, key) => {
        const issues = issuesByDay.get(key);
        const validRows = state[key].filter((row) => !issues?.has(row.uid));
        acc[key] = validRows.map((row) => [row.open, row.close]);
        return acc;
      }, {}),
    [state, issuesByDay]
  );

  function setDay(key: WeekdayKey, rows: IntervalRow[]) {
    setState((prev) => ({ ...prev, [key]: rows }));
  }

  function toggleDay(key: WeekdayKey, open: boolean) {
    if (open) {
      if (state[key].length === 0) {
        setDay(key, [makeRow(NEW_INTERVAL_DEFAULT[0], NEW_INTERVAL_DEFAULT[1])]);
      }
    } else {
      setDay(key, []);
    }
  }

  function addInterval(key: WeekdayKey) {
    setDay(key, [
      ...state[key],
      makeRow(SECOND_INTERVAL_DEFAULT[0], SECOND_INTERVAL_DEFAULT[1]),
    ]);
  }

  function removeInterval(key: WeekdayKey, uid: string) {
    setDay(key, state[key].filter((row) => row.uid !== uid));
  }

  function updateInterval(
    key: WeekdayKey,
    uid: string,
    field: "open" | "close",
    value: string
  ) {
    setDay(
      key,
      state[key].map((row) => (row.uid === uid ? { ...row, [field]: value } : row))
    );
  }

  function copySundayToWeekdays() {
    const source = state.sun;
    setState((prev) => {
      const next = { ...prev };
      for (const day of ["mon", "tue", "wed", "thu"] as WeekdayKey[]) {
        next[day] = source.map((row) => makeRow(row.open, row.close));
      }
      return next;
    });
  }

  function applySunThurPreset() {
    setState((prev) =>
      applyIntervalToDays(
        prev,
        ["sun", "mon", "tue", "wed", "thu"] as WeekdayKey[],
        SUN_THU_INTERVAL
      )
    );
  }

  function applyFridayPreset() {
    setState((prev) =>
      applyIntervalToDays(prev, ["fri"] as WeekdayKey[], FRIDAY_INTERVAL)
    );
  }

  function markSaturdayClosed() {
    setDay("sat", []);
  }

  function clearAll() {
    setState(
      WEEKDAY_KEYS.reduce<DayState>((acc, key) => {
        acc[key] = [];
        return acc;
      }, {} as DayState)
    );
  }

  return (
    <div className="space-y-4">
      <input type="hidden" name="opening_hours_structured_json" value={json} />

      <div
        className="rounded-xl border border-[rgba(251,191,36,0.28)] bg-[rgba(251,191,36,0.08)] px-3 py-2 text-xs leading-6 text-[#FBBF24]"
        role="note"
      >
        בדקו שהשעות נכונות לפני פרסום.
      </div>

      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold text-[#9DA3C8]">
          הגדרה מהירה
        </legend>
        <div className="flex flex-wrap gap-2">
          <QuickActionButton
            disabled={disabled}
            onClick={applySunThurPreset}
            label="א׳–ה׳ 08:00–22:00"
          />
          <QuickActionButton
            disabled={disabled}
            onClick={applyFridayPreset}
            label="שישי 08:00–15:00"
          />
          <QuickActionButton
            disabled={disabled}
            onClick={markSaturdayClosed}
            label="שבת סגור"
          />
          <QuickActionButton
            disabled={disabled}
            onClick={copySundayToWeekdays}
            label="העתק לכל ימי החול"
          />
          <QuickActionButton
            disabled={disabled}
            onClick={clearAll}
            label="נקה הכל"
            tone="danger"
          />
        </div>
      </fieldset>

      <div className="grid gap-2">
        {WEEKDAYS.map(({ key, label }) => {
          const rows = state[key];
          const dayIssues = issuesByDay.get(key) ?? new Map();
          const isOpen = rows.length > 0;
          const summary = buildDaySummary(rows);
          const toggleId = `${reactId}-${key}-open`;
          return (
            <div
              key={key}
              className={`space-y-2 rounded-xl border p-3 ${
                isOpen
                  ? "border-[rgba(99,108,200,0.22)] bg-[#0D0E1A]"
                  : "border-[rgba(99,108,200,0.14)] bg-[#0B0C16]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="min-w-[3.5rem] text-sm font-bold text-[#EEF0FF]">
                    {label}
                  </span>
                  <label
                    htmlFor={toggleId}
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#9DA3C8]"
                  >
                    <input
                      id={toggleId}
                      type="checkbox"
                      checked={isOpen}
                      disabled={disabled}
                      onChange={(event) => toggleDay(key, event.target.checked)}
                      className="h-4 w-4 cursor-pointer rounded border-[rgba(99,108,200,0.4)] bg-[#1C1E33] text-[#2DD4BF] focus:ring-[#2DD4BF] disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    {isOpen ? "פתוח" : "סגור"}
                  </label>
                </div>
                {isOpen ? (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => addInterval(key)}
                    className="rounded-full border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-1 text-[11px] font-semibold text-[#9DA3C8] transition hover:border-[#4F6FE8] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    הוסף טווח
                  </button>
                ) : (
                  <span className="text-[11px] text-[#5B6080]">
                    {label === "שבת" ? "שבת סגור" : "ללא שעות"}
                  </span>
                )}
              </div>

              {isOpen ? (
                <div className="space-y-2">
                  {rows.map((row) => {
                    const issue = dayIssues.get(row.uid);
                    const overnight = !issue && isOvernight(row.open, row.close);
                    return (
                      <div
                        key={row.uid}
                        className={`grid gap-2 rounded-lg border p-2 sm:grid-cols-[1fr_1fr_auto] ${
                          issue
                            ? "border-[rgba(252,165,165,0.45)] bg-[rgba(252,165,165,0.05)]"
                            : "border-[rgba(99,108,200,0.18)] bg-[#111220]"
                        }`}
                      >
                        <label className="block space-y-1">
                          <span className="text-[11px] font-medium text-[#9DA3C8]">
                            פתיחה
                          </span>
                          <input
                            type="time"
                            dir="ltr"
                            step={TIME_STEP_SECONDS}
                            disabled={disabled}
                            value={row.open}
                            onChange={(event) =>
                              updateInterval(key, row.uid, "open", event.target.value)
                            }
                            aria-label={`${label} שעת פתיחה`}
                            aria-invalid={Boolean(issue)}
                            className="w-full rounded-lg border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-sm text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[11px] font-medium text-[#9DA3C8]">
                            סגירה
                          </span>
                          <input
                            type="time"
                            dir="ltr"
                            step={TIME_STEP_SECONDS}
                            disabled={disabled}
                            value={row.close}
                            onChange={(event) =>
                              updateInterval(key, row.uid, "close", event.target.value)
                            }
                            aria-label={`${label} שעת סגירה`}
                            aria-invalid={Boolean(issue)}
                            className="w-full rounded-lg border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-sm text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
                          />
                        </label>
                        <div className="flex items-end justify-end">
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => removeInterval(key, row.uid)}
                            aria-label={`הסרת טווח ${label}`}
                            className="rounded-full border border-[rgba(252,165,165,0.35)] bg-transparent px-3 py-1.5 text-[11px] font-semibold text-[#FCA5A5] transition hover:border-[#FCA5A5] hover:bg-[rgba(252,165,165,0.08)] focus:outline-none focus:ring-2 focus:ring-[#FCA5A5] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            הסר טווח
                          </button>
                        </div>
                        {issue ? (
                          <p
                            role="alert"
                            className="sm:col-span-3 text-[11px] font-medium text-[#FCA5A5]"
                          >
                            {issue.message}
                          </p>
                        ) : overnight ? (
                          <p className="sm:col-span-3 text-[11px] text-[#FBBF24]">
                            טווח חוצה חצות (סגירה למחרת).
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <div className="text-[11px] tabular-nums text-[#9DA3C8]">
                סיכום: <bdi dir="ltr">{summary}</bdi>
              </div>
            </div>
          );
        })}
      </div>

      {hasErrors ? (
        <p
          role="alert"
          className="rounded-xl border border-[rgba(252,165,165,0.45)] bg-[rgba(252,165,165,0.07)] px-3 py-2 text-xs font-medium text-[#FCA5A5]"
        >
          יש שגיאות בטווחי השעות. תקנו אותן לפני שמירה.
        </p>
      ) : null}

      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-[#9DA3C8]">תצוגה מקדימה</h4>
        <div className="rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#0D0E1A] p-3">
          <HoursHeatmap hours={heatmapValue} />
        </div>
      </div>
    </div>
  );
}

function QuickActionButton({
  label,
  onClick,
  disabled,
  tone = "default",
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  tone?: "default" | "danger";
}) {
  const base =
    "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60";
  const palette =
    tone === "danger"
      ? "border-[rgba(252,165,165,0.35)] bg-transparent text-[#FCA5A5] hover:border-[#FCA5A5] hover:bg-[rgba(252,165,165,0.08)] focus:ring-[#FCA5A5]"
      : "border-[rgba(99,108,200,0.25)] bg-[#1C1E33] text-[#9DA3C8] hover:border-[#4F6FE8] hover:text-[#EEF0FF] focus:ring-[#2DD4BF]";
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${palette}`}
    >
      {label}
    </button>
  );
}
