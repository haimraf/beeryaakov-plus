export type BusinessAvailabilityStatus =
  | "open"
  | "closed"
  | "appointment"
  | "unknown";

export type BusinessAvailability = {
  status: BusinessAvailabilityStatus;
  label: string;
};

type OpeningWindow = {
  day: number;
  start: number;
  end: number;
};

const DAY_NAME: Record<number, string> = {
  0: "ראשון",
  1: "שני",
  2: "שלישי",
  3: "רביעי",
  4: "חמישי",
  5: "שישי",
  6: "שבת",
};

const DAY_TOKEN_TO_INDEX: Record<string, number> = {
  א: 0,
  ראשון: 0,
  ב: 1,
  שני: 1,
  ג: 2,
  שלישי: 2,
  ד: 3,
  רביעי: 3,
  ה: 4,
  חמישי: 4,
  ו: 5,
  שישי: 5,
  ש: 6,
  שבת: 6,
};

export function getBusinessAvailability(
  openingHoursText: string | null | undefined,
  now = new Date()
): BusinessAvailability {
  const text = openingHoursText?.trim() ?? "";
  if (text.length === 0) {
    return { status: "unknown", label: "שעות לא עודכנו" };
  }

  if (/בתיאום|תיאום מראש|לפי תיאום|בתאום|בתאום מראש/.test(text)) {
    return { status: "appointment", label: "בתיאום מראש" };
  }

  const windows = parseOpeningWindows(text);
  if (windows.length === 0) {
    return { status: "unknown", label: "שעות לפי הטקסט" };
  }

  const { day, minutes } = getIsraelTimeParts(now);
  const todaysWindows = windows.filter((window) => window.day === day);
  const openWindow = todaysWindows.find(
    (window) => minutes >= window.start && minutes < window.end
  );

  if (openWindow) {
    return {
      status: "open",
      label: `פתוח עכשיו, עד ${formatMinutes(openWindow.end)}`,
    };
  }

  if (todaysWindows.length > 0) {
    return { status: "closed", label: "סגור כרגע" };
  }

  return { status: "closed", label: `סגור היום (${DAY_NAME[day]})` };
}

function parseOpeningWindows(text: string): OpeningWindow[] {
  const lines = text
    .split(/\n|;/)
    .map((line) => line.trim())
    .filter(Boolean);

  const windows: OpeningWindow[] = [];
  for (const line of lines) {
    const timeRanges = Array.from(
      line.matchAll(/(\d{1,2})(?::(\d{2}))?\s*[-–—]\s*(\d{1,2})(?::(\d{2}))?/g)
    );
    if (timeRanges.length === 0) {
      continue;
    }

    const firstTimeIndex = timeRanges[0].index ?? 0;
    const dayText = line.slice(0, firstTimeIndex);
    const days = parseDays(dayText);
    if (days.length === 0) {
      continue;
    }

    for (const range of timeRanges) {
      const start = toMinutes(range[1], range[2]);
      const end = toMinutes(range[3], range[4]);
      if (start === null || end === null || end <= start) {
        continue;
      }
      for (const day of days) {
        windows.push({ day, start, end });
      }
    }
  }

  return windows;
}

function parseDays(input: string): number[] {
  const normalized = input
    .replace(/[׳'"]/g, "")
    .replace(/עד/g, "-")
    .replace(/–|—/g, "-")
    .trim();

  const rangeMatch = normalized.match(
    /(ראשון|שני|שלישי|רביעי|חמישי|שישי|שבת|[אבגדהוש])\s*-\s*(ראשון|שני|שלישי|רביעי|חמישי|שישי|שבת|[אבגדהוש])/
  );
  if (rangeMatch) {
    const start = DAY_TOKEN_TO_INDEX[rangeMatch[1]];
    const end = DAY_TOKEN_TO_INDEX[rangeMatch[2]];
    if (start !== undefined && end !== undefined) {
      return expandDayRange(start, end);
    }
  }

  const dayMatches = Array.from(
    normalized.matchAll(/ראשון|שני|שלישי|רביעי|חמישי|שישי|שבת|[אבגדהוש]/g)
  );
  const days = new Set<number>();
  for (const match of dayMatches) {
    const day = DAY_TOKEN_TO_INDEX[match[0]];
    if (day !== undefined) {
      days.add(day);
    }
  }

  return Array.from(days).sort((a, b) => a - b);
}

function expandDayRange(start: number, end: number): number[] {
  if (start <= end) {
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }
  return [
    ...Array.from({ length: 7 - start }, (_, index) => start + index),
    ...Array.from({ length: end + 1 }, (_, index) => index),
  ];
}

function toMinutes(hourText: string, minuteText: string | undefined): number | null {
  const hour = Number(hourText);
  const minute = minuteText ? Number(minuteText) : 0;
  if (
    Number.isNaN(hour) ||
    Number.isNaN(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }
  return hour * 60 + minute;
}

function getIsraelTimeParts(date: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jerusalem",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "Sun";
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
  const day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[
    weekday
  ] ?? 0;

  return { day, minutes: hour * 60 + minute };
}

function formatMinutes(minutes: number): string {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  return `${hour.toString().padStart(2, "0")}:${minute
    .toString()
    .padStart(2, "0")}`;
}
