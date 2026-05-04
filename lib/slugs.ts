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
  מתקדמת: null,
  מתקדם: null,
  בעמ: null,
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

export function transliterateHebrewToLatin(input: string): string {
  return Array.from(input)
    .map((char) => HEBREW_LETTERS[char] ?? char)
    .join("");
}

export function createBusinessSlug(name: string): string {
  const words = name
    .trim()
    .toLowerCase()
    .split(/[\s\-_/.,:;()[\]{}"'“”׳״]+/)
    .map((word) => word.trim())
    .filter(Boolean)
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

  return base.length > 0 ? base : "business";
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
