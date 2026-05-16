// Satori (used by next/og) renders text left-to-right without applying the
// Unicode Bidi algorithm, so Hebrew strings come out reading backwards. The
// historical workaround in the OG/social routes was to reverse every character
// before handing the string to Satori, which fixes pure-Hebrew text but mirrors
// any embedded Latin words (e.g. "Tamar Patisserie" → "eireissitaP ramaT").
//
// `toRtlImageText` handles all three cases:
//   - pure Latin/ASCII → returned as-is so it renders LTR naturally
//   - pure Hebrew → reversed wholesale, matching the previous behavior
//   - mixed → split into Hebrew/Latin/neutral runs; Hebrew runs are reversed
//     individually, Latin runs are preserved, and the run order is reversed so
//     the visual layout matches what proper RTL bidi would produce.

const LATIN_RE = /[A-Za-z0-9]/;
const HEBREW_RE = /[֐-׿]/;

export function containsLatinText(value: string): boolean {
  return LATIN_RE.test(value);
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

  // Trailing neutrals stick to the final strong run when one exists so things
  // like "BY+" or "Tamar." don't get split off from their parent token.
  if (currentKind !== null) {
    runs.push({ kind: currentKind, text: buffer + pendingNeutral });
  } else if (pendingNeutral) {
    runs.push({ kind: "neutral", text: pendingNeutral });
  }

  return runs;
}

function reverseChars(value: string): string {
  return Array.from(value).reverse().join("");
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

  const runs = tokenizeRuns(value);
  return runs
    .map((run) => (run.kind === "hebrew" ? reverseChars(run.text) : run.text))
    .reverse()
    .join("");
}
