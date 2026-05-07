const HEBREW_WORD_OVERRIDES: Record<string, string | null> = {
  לאה: "lea",
  חנימוב: "hanimov",
  מיתוגיה: "mitugia",
  קליניקה: "clinic",
  לקליניקה: "clinic",
  קוסמטיקה: "cosmetics",
  לקוסמטיקה: "cosmetics",
  קוסמטי: "cosmetics",
  קוסמטית: "cosmetics",
  קלאסיק: "classic",
  קלאסי: "classic",
  קלאסית: "classic",
  מתקדמת: null,
  מתקדם: null,
  בעמ: null,
};

const MAX_SLUG_WORDS = 4;
const MAX_SLUG_LENGTH = 56;
const SLUG_FIXUPS: Record<string, string> = {
  kvbi: "kobi",
  klasik: "classic",
};

const HEBREW_LETTERS: Record<string, string> = {
  א: "a",
  ב: "b",
  ג: "g",
  ד: "d",
  ה: "h",
  ו: "v",
  ז: "z",
  ח: "h",
  ט: "t",
  י: "i",
  כ: "k",
  ך: "k",
  ל: "l",
  מ: "m",
  ם: "m",
  נ: "n",
  ן: "n",
  ס: "s",
  ע: "a",
  פ: "p",
  ף: "f",
  צ: "tz",
  ץ: "tz",
  ק: "k",
  ר: "r",
  ש: "sh",
  ת: "t",
};

const HEBREW_RANGE = /[֐-׿]/;

export function transliterateHebrewToLatin(input: string): string {
  const chars = Array.from(input);
  return chars
    .map((char, i) => {
      if (char === "ו") {
        const prev = chars[i - 1];
        const next = chars[i + 1];
        const prevIsHebrew = prev !== undefined && HEBREW_RANGE.test(prev);
        const nextIsHebrew = next !== undefined && HEBREW_RANGE.test(next);
        if (prevIsHebrew && nextIsHebrew && prev !== "ו" && next !== "ו") {
          return "o";
        }
      }
      return HEBREW_LETTERS[char] ?? char;
    })
    .join("");
}

function preprocessBusinessName(name: string): string {
  return name
    .replace(/\p{Extended_Pictographic}/gu, "")
    .split(/\s(?:-|–|—|\||\/)\s/)[0]
    .trim();
}

export function createBusinessSlug(name: string): string {
  const words = preprocessBusinessName(name)
    .toLowerCase()
    .split(/[\s\-_/.,:;()[\]{}"'“”׳״]+/)
    .map((word) => word.trim())
    .filter(Boolean)
    .slice(0, MAX_SLUG_WORDS)
    .map((word) => {
      if (Object.prototype.hasOwnProperty.call(HEBREW_WORD_OVERRIDES, word)) {
        return HEBREW_WORD_OVERRIDES[word];
      }
      return transliterateHebrewToLatin(word);
    })
    .filter((word): word is string => Boolean(word));

  const base = words
    .join("-")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const fixedBase = base
    .split("-")
    .map((part) => SLUG_FIXUPS[part] ?? part)
    .join("-")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, "");

  return fixedBase.length > 0 ? fixedBase : "business";
}

export function ensureUniqueBusinessSlug(
  baseSlug: string,
  existingSlugs: ReadonlySet<string>
): string {
  const cleanBase = createBusinessSlug(baseSlug);
  if (!existingSlugs.has(cleanBase)) {
    return cleanBase;
  }

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const suffix = Math.random().toString(36).slice(2, 6);
    const candidate = `${cleanBase}-${suffix}`;
    if (!existingSlugs.has(candidate)) {
      return candidate;
    }
  }

  return `${cleanBase}-${Date.now().toString(36)}`;
}

export function createUniqueBusinessSlug(
  name: string,
  existingSlugs: ReadonlySet<string>
): string {
  return ensureUniqueBusinessSlug(createBusinessSlug(name), existingSlugs);
}
