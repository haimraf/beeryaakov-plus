// Satori/next-og needs Hebrew glyphs pre-shaped for image output. Hebrew text is
// handed to an explicitly dir="rtl" element after reversing the render string.
// The image routes keep business names on one responsive line because Satori
// breaks wrapped RTL text by source order rather than visual reading order.
//
// Documented safety examples for local helper checks:
// - "מרפאת שיניים גבריאלוב" -> "בולאירבג םייניש תאפרמ"
// - "שיפוצי איש מצליח" -> "חילצמ שיא יצופיש"
// - "מוטי אביזרי סלולר" -> "רלולס ירזיבא יטומ"
// - "א. נור רחמים חומרי בניין" -> "ןיינב ירמוח םימחר רונ .א"
// - "Tamar Patisserie" -> unchanged
// - "BY+ באר יעקב פלוס" -> "סולפ בקעי ראב BY+"
// - "Studio Tamar סטודיו תמר" -> "רמת וידוטס Studio Tamar"

const LATIN_RE = /[A-Za-z0-9+]/;
const HEBREW_RE = /[֐-׿]/;

export function containsLatinText(value: string): boolean {
  return LATIN_RE.test(value);
}

function reverseChars(value: string): string {
  return Array.from(value).reverse().join("");
}

function containsHebrewText(value: string): boolean {
  return HEBREW_RE.test(value);
}

type RunKind = "latin" | "hebrew" | "neutral";
type Run = { kind: RunKind; text: string };

function classify(char: string): RunKind {
  if (LATIN_RE.test(char)) return "latin";
  if (HEBREW_RE.test(char)) return "hebrew";
  return "neutral";
}

function tokenizeRuns(value: string): Run[] {
  const runs: Run[] = [];
  let currentKind: "latin" | "hebrew" | null = null;
  let buffer = "";
  let pendingNeutral = "";

  for (const ch of value) {
    const kind = classify(ch);
    if (kind === "neutral") {
      pendingNeutral += ch;
      continue;
    }
    if (currentKind === null) {
      if (pendingNeutral) {
        runs.push({ kind: "neutral", text: pendingNeutral });
        pendingNeutral = "";
      }
      currentKind = kind;
      buffer = ch;
    } else if (kind === currentKind) {
      buffer += pendingNeutral + ch;
      pendingNeutral = "";
    } else {
      runs.push({ kind: currentKind, text: buffer });
      if (pendingNeutral) {
        runs.push({ kind: "neutral", text: pendingNeutral });
        pendingNeutral = "";
      }
      currentKind = kind;
      buffer = ch;
    }
  }

  if (currentKind !== null) {
    runs.push({ kind: currentKind, text: buffer + pendingNeutral });
  } else if (pendingNeutral) {
    runs.push({ kind: "neutral", text: pendingNeutral });
  }

  return runs;
}

export function toRtlImageText(value: string): string {
  const hasLatin = containsLatinText(value);
  const hasHebrew = containsHebrewText(value);

  if (!hasHebrew) {
    return value;
  }
  if (!hasLatin) {
    return reverseChars(value);
  }

  return tokenizeRuns(value)
    .map((run) => (run.kind === "hebrew" ? reverseChars(run.text) : run.text))
    .reverse()
    .join("");
}
