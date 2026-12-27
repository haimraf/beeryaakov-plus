import type { BusinessRow } from "@/lib/businesses";
import {
  computeCardCompleteness,
  hasNoCustomerArrival,
  type CompletenessInput,
} from "@/lib/card-completeness";
import {
  isSamePublicNoteText,
  normalizePublicNoteText,
  publicNoteContainsSameText,
} from "@/lib/public-note-dedupe";

export type AvailabilityMode =
  | "unknown"
  | "regular_hours"
  | "by_appointment"
  | "flexible"
  | "temporarily_closed";

export type WeekdayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
export type OpeningInterval = [string, string];
export type StructuredOpeningHours = Partial<Record<WeekdayKey, OpeningInterval[]>>;

export type AvailabilityStatus =
  | "open"
  | "closed"
  | "appointment"
  | "flexible"
  | "temporarily_closed"
  | "unknown";

export type BusinessAvailability = {
  status: AvailabilityStatus;
  label: string;
  reliable: boolean;
  tone: "open" | "closed" | "neutral" | "warning";
};

export const WEEKDAYS: Array<{ key: WeekdayKey; label: string }> = [
  { key: "sun", label: "ראשון" },
  { key: "mon", label: "שני" },
  { key: "tue", label: "שלישי" },
  { key: "wed", label: "רביעי" },
  { key: "thu", label: "חמישי" },
  { key: "fri", label: "שישי" },
  { key: "sat", label: "שבת" },
];

const DAY_ORDER: WeekdayKey[] = WEEKDAYS.map((day) => day.key);

const DAY_INDEX: Record<WeekdayKey, number> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
};

const EN_WEEKDAY_TO_KEY: Record<string, WeekdayKey> = {
  Sun: "sun",
  Mon: "mon",
  Tue: "tue",
  Wed: "wed",
  Thu: "thu",
  Fri: "fri",
  Sat: "sat",
};

const GENERIC_AVAILABILITY_WORDS = new Set([
  "את",
  "בדיקה",
  "הגעה",
  "ההגעה",
  "המידע",
  "העסק",
  "השעות",
  "זמינות",
  "ישירות",
  "כדאי",
  "לאמת",
  "לבדוק",
  "לברר",
  "לוודא",
  "לפי",
  "לפני",
  "לתאם",
  "מול",
  "מומלץ",
  "מוצגת",
  "מוצגות",
  "מראש",
  "עם",
  "פעילות",
  "פרטים",
  "קשר",
  "רצוי",
  "שעות",
  "שנבדק",
  "תיאום",
]);

export const AVAILABILITY_MODE_LABEL: Record<AvailabilityMode, string> = {
  unknown: "לא ידוע",
  regular_hours: "שעות קבועות",
  by_appointment: "בתיאום מראש",
  flexible: "זמינות משתנה",
  temporarily_closed: "סגור זמנית",
};

export function getBusinessAvailability(
  business: Pick<
    BusinessRow,
    | "availability_mode"
    | "opening_hours_structured"
    | "timezone"
    | "opening_hours_text"
  >,
  now: Date = new Date()
): BusinessAvailability {
  const mode = normalizeAvailabilityMode(business.availability_mode);

  if (mode === "by_appointment") {
    return {
      status: "appointment",
      label: "בתיאום מראש",
      reliable: false,
      tone: "neutral",
    };
  }

  if (mode === "flexible") {
    return {
      status: "flexible",
      label: "זמינות משתנה",
      reliable: false,
      tone: "neutral",
    };
  }

  if (mode === "temporarily_closed") {
    return {
      status: "temporarily_closed",
      label: "סגור זמנית",
      reliable: true,
      tone: "warning",
    };
  }

  if (mode !== "regular_hours") {
    return {
      status: "unknown",
      label: "שעות פעילות",
      reliable: false,
      tone: "neutral",
    };
  }

  const structured = normalizeStructuredHours(business.opening_hours_structured);
  if (!structured || !hasAnyStructuredHours(structured)) {
    return {
      status: "unknown",
      label: "שעות פעילות",
      reliable: false,
      tone: "neutral",
    };
  }

  const timezone = business.timezone?.trim() || "Asia/Jerusalem";
  const local = getZonedDayAndMinutes(now, timezone);
  const todayIntervals = structured[local.day] ?? [];
  const currentInterval = todayIntervals.find(([open, close]) =>
    isMinuteInsideInterval(local.minutes, parseTime(open), parseTime(close))
  );

  if (currentInterval) {
    const closeMinutes = parseTime(currentInterval[1]);
    const minutesUntilClose =
      closeMinutes > local.minutes
        ? closeMinutes - local.minutes
        : 24 * 60 - local.minutes + closeMinutes;
    return {
      status: "open",
      label:
        minutesUntilClose <= 60
          ? "פתוח עכשיו · נסגר בקרוב"
          : "פתוח עכשיו",
      reliable: true,
      tone: "open",
    };
  }

  const nextOpening = findNextOpening(structured, local.day, local.minutes);
  if (!nextOpening) {
    return {
      status: "closed",
      label: "סגור כרגע",
      reliable: true,
      tone: "closed",
    };
  }

  return {
    status: "closed",
    label: formatNextOpeningLabel(
      nextOpening.offsetDays,
      nextOpening.day,
      nextOpening.time
    ),
    reliable: true,
    tone: "closed",
  };
}

export function isBusinessOpenNow(
  business: Pick<
    BusinessRow,
    | "availability_mode"
    | "opening_hours_structured"
    | "timezone"
    | "opening_hours_text"
  >,
  now: Date = new Date()
): boolean {
  return getBusinessAvailability(business, now).status === "open";
}

export function getNextOpeningText(
  business: Pick<
    BusinessRow,
    | "availability_mode"
    | "opening_hours_structured"
    | "timezone"
    | "opening_hours_text"
  >,
  now: Date = new Date()
): string | null {
  const availability = getBusinessAvailability(business, now);
  return availability.status === "closed" ? availability.label : null;
}

export function getAvailabilityBadge(
  business: Pick<
    BusinessRow,
    | "availability_mode"
    | "opening_hours_structured"
    | "timezone"
    | "opening_hours_text"
  >,
  now: Date = new Date()
): BusinessAvailability | null {
  const availability = getBusinessAvailability(business, now);
  if (availability.status === "unknown") {
    return null;
  }
  return availability;
}

export function compareBusinessesByAvailability(
  a: BusinessRow,
  b: BusinessRow,
  now: Date = new Date()
): number {
  const aRank = getAvailabilitySortRank(a, now);
  const bRank = getAvailabilitySortRank(b, now);
  if (aRank !== bRank) {
    return aRank - bRank;
  }
  return (b.published_at ?? b.updated_at).localeCompare(
    a.published_at ?? a.updated_at
  );
}

export function formatStructuredHoursSummary(
  hours: StructuredOpeningHours | null | undefined
): string | null {
  const normalized = normalizeStructuredHours(hours);
  if (!normalized || !hasAnyStructuredHours(normalized)) {
    return null;
  }

  const openDays = WEEKDAYS.flatMap(({ key, label }) => {
    const intervals = normalized[key] ?? [];
    if (intervals.length === 0) {
      return [];
    }
    const [first] = intervals;
    return [`${label}: ${first[0]}–${first[1]}`];
  });

  return openDays.slice(0, 3).join(" · ");
}

export function formatStructuredHoursRows(
  hours: StructuredOpeningHours | null | undefined
): Array<{ key: WeekdayKey; label: string; text: string }> {
  const normalized = normalizeStructuredHours(hours);
  if (!normalized || !hasAnyStructuredHours(normalized)) {
    return [];
  }
  return WEEKDAYS.map(({ key, label }) => {
    const intervals = normalized?.[key] ?? [];
    const text =
      intervals.length > 0
        ? intervals.map(([open, close]) => `${open}–${close}`).join(", ")
        : "סגור";
    return { key, label, text };
  });
}

export function normalizeStructuredHours(
  value: unknown
): StructuredOpeningHours | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const result: StructuredOpeningHours = {};
  for (const day of DAY_ORDER) {
    const rawIntervals = (value as Record<string, unknown>)[day];
    if (!Array.isArray(rawIntervals)) {
      result[day] = [];
      continue;
    }

    result[day] = rawIntervals.flatMap((interval): OpeningInterval[] => {
      if (!Array.isArray(interval) || interval.length < 2) {
        return [];
      }
      const open = String(interval[0] ?? "").trim();
      const close = String(interval[1] ?? "").trim();
      if (!isTimeString(open) || !isTimeString(close)) {
        return [];
      }
      return [[open, close]];
    });
  }

  return result;
}

export function hasAnyStructuredHours(
  value: StructuredOpeningHours | null | undefined
): boolean {
  const normalized = normalizeStructuredHours(value);
  if (!normalized) {
    return false;
  }

  return DAY_ORDER.some((day) => {
    const intervals = normalized[day] ?? [];
    return intervals.some(
      (interval) =>
        Array.isArray(interval) &&
        interval.length >= 2 &&
        isTimeString(interval[0]) &&
        isTimeString(interval[1]) &&
        interval[0] !== interval[1]
    );
  });
}

export function getAvailabilityDisclaimer(
  business: Pick<
    BusinessRow,
    | "availability_mode"
    | "opening_hours_structured"
    | "opening_hours_text"
    | "availability_note"
  > &
    CompletenessInput
): string | null {
  // "Before you arrive" only makes sense when there is somewhere to arrive at.
  const beforeVisit = hasNoCustomerArrival(business) ? "מראש" : null;
  const mode = normalizeAvailabilityMode(business.availability_mode);
  const hoursText = business.opening_hours_text?.trim() ?? "";
  const availabilityNote = business.availability_note?.trim() ?? "";

  if (availabilityNote.length > 0) {
    return null;
  }

  if (hasAvailabilityVerifyRecommendation(hoursText)) {
    return null;
  }

  if (hasAnyStructuredHours(business.opening_hours_structured)) {
    return `השעות מוצגות לפי המידע שנבדק. מומלץ לוודא זמינות מול העסק ${beforeVisit ?? "לפני ההגעה"}.`;
  }

  if (mode === "by_appointment" || hoursText.includes("בתיאום")) {
    return "הזמינות מוצגת לפי המידע שנבדק. מומלץ לתאם מראש מול העסק.";
  }

  if (mode === "flexible") {
    return "הזמינות משתנה. מומלץ לוודא זמינות מול העסק מראש.";
  }

  if (hoursText.length === 0) {
    // Hours this kind of service doesn't need are not reported as missing.
    if (computeCardCompleteness(business).hours !== "missing") {
      return null;
    }
    return "לא פורסמו שעות פעילות. מומלץ ליצור קשר עם העסק לפני ההגעה.";
  }

  // Free-text claims like "שירות 24 שעות ביממה" / "24/7" cannot be verified
  // against structured hours — the dot-status falls back to a cautious tone
  // but visitors still benefit from an explicit "verify before ordering" nudge
  // that matches the on-demand, customer-location nature of those services.
  if (isAroundTheClockAvailabilityText(hoursText)) {
    return "מומלץ לוודא זמינות לפני הזמנה.";
  }

  return `הזמינות מוצגת לפי המידע שנבדק. מומלץ לוודא מול העסק ${beforeVisit ?? "לפני הגעה"}.`;
}

export function isAroundTheClockAvailabilityText(value: string): boolean {
  const normalized = normalizePublicNoteText(value);

  if (normalized.length === 0) {
    return false;
  }

  return /24\s*\/\s*7|24\s*שעות|מסביב\s*לשעון|סביב\s*השעון/.test(normalized);
}

export function shouldShowPublicAvailabilityNote(
  note: string,
  relatedTexts: Array<string | null | undefined>
): boolean {
  const normalizedNote = normalizePublicNoteText(note);

  if (normalizedNote.length === 0) {
    return false;
  }

  return !relatedTexts.some((relatedText) =>
    isDuplicateAvailabilityNote(note, relatedText)
  );
}

export function isSameAvailabilityText(
  value: string,
  availabilityLabel: string | undefined
): boolean {
  return isSamePublicNoteText(value, availabilityLabel);
}

export function isUsefulHoursContext(
  value: string,
  availabilityLabel: string | undefined
): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0 || isSameAvailabilityText(trimmed, availabilityLabel)) {
    return false;
  }

  return !looksLikeScheduleOnly(trimmed);
}

export function hasAvailabilityVerifyRecommendation(value: string): boolean {
  const normalized = normalizePublicNoteText(value);

  if (normalized.length === 0) {
    return false;
  }

  return (
    /(מומלץ|כדאי|רצוי).*(לוודא|לבדוק|לברר|לאמת|לתאם|ליצור קשר)/.test(
      normalized
    ) ||
    /(לפני הגעה|לפני ההגעה)/.test(normalized)
  );
}

export function normalizeAvailabilityMode(value: unknown): AvailabilityMode {
  return [
    "unknown",
    "regular_hours",
    "by_appointment",
    "flexible",
    "temporarily_closed",
  ].includes(String(value))
    ? (String(value) as AvailabilityMode)
    : "unknown";
}

function getAvailabilitySortRank(business: BusinessRow, now: Date): number {
  const availability = getBusinessAvailability(business, now);
  if (availability.status === "open") {
    return 0;
  }
  if (availability.status === "appointment" || availability.status === "flexible") {
    return 1;
  }
  if (availability.status === "closed") {
    return 2;
  }
  if (availability.status === "temporarily_closed") {
    return 4;
  }
  return 3;
}

function isDuplicateAvailabilityNote(
  note: string,
  relatedText: string | null | undefined
): boolean {
  if (!relatedText) {
    return false;
  }

  if (
    isSamePublicNoteText(note, relatedText) ||
    publicNoteContainsSameText(note, relatedText)
  ) {
    return true;
  }

  return (
    hasAvailabilityVerifyRecommendation(note) &&
    hasAvailabilityVerifyRecommendation(relatedText) &&
    isGenericAvailabilityVerifyNote(note)
  );
}

function isGenericAvailabilityVerifyNote(value: string): boolean {
  const normalized = normalizePublicNoteText(value);

  if (!hasAvailabilityVerifyRecommendation(normalized)) {
    return false;
  }

  const uniqueWords = normalized
    .split(" ")
    .filter((word) => word.length > 0)
    .filter((word) => !GENERIC_AVAILABILITY_WORDS.has(word));

  return uniqueWords.length <= 1;
}

function looksLikeScheduleOnly(value: string): boolean {
  const withoutTimes = value
    .replace(/\d{1,2}:\d{2}/g, "")
    .replace(
      /ראשון|שני|שלישי|רביעי|חמישי|שישי|שבת|יום|ימים|א|ב|ג|ד|ה|ו|ש|עד|סגור/g,
      ""
    )
    .replace(/[0-9\s:.,;'"׳״/\\|()[\]{}+\-–—_]+/g, "");

  return withoutTimes.trim().length === 0;
}

function findNextOpening(
  hours: StructuredOpeningHours,
  currentDay: WeekdayKey,
  currentMinutes: number
): { offsetDays: number; day: WeekdayKey; time: string } | null {
  const currentIndex = DAY_INDEX[currentDay];
  for (let offsetDays = 0; offsetDays < 7; offsetDays += 1) {
    const day = DAY_ORDER[(currentIndex + offsetDays) % DAY_ORDER.length];
    const intervals = hours[day] ?? [];
    for (const [open] of intervals) {
      const openMinutes = parseTime(open);
      if (offsetDays > 0 || openMinutes > currentMinutes) {
        return { offsetDays, day, time: open };
      }
    }
  }
  return null;
}

function formatNextOpeningLabel(
  offsetDays: number,
  day: WeekdayKey,
  time: string
): string {
  if (offsetDays === 0) {
    return `סגור כרגע · נפתח היום ב־${time}`;
  }
  if (offsetDays === 1) {
    return `סגור כרגע · נפתח מחר ב־${time}`;
  }
  const dayLabel = WEEKDAYS.find((weekday) => weekday.key === day)?.label;
  return dayLabel
    ? `סגור כרגע · נפתח ביום ${dayLabel} ב־${time}`
    : "סגור כרגע";
}

function getZonedDayAndMinutes(
  date: Date,
  timeZone: string
): { day: WeekdayKey; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "Sun";
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");

  return {
    day: EN_WEEKDAY_TO_KEY[weekday] ?? "sun",
    minutes: hour * 60 + minute,
  };
}

function isMinuteInsideInterval(
  current: number,
  open: number,
  close: number
): boolean {
  if (open === close) {
    return false;
  }
  if (close > open) {
    return current >= open && current < close;
  }
  return current >= open || current < close;
}

function parseTime(value: string): number {
  const [hour = "0", minute = "0"] = value.split(":");
  return Number(hour) * 60 + Number(minute);
}

function isTimeString(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
