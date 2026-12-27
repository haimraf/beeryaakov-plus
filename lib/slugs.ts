const HEBREW_WORD_OVERRIDES: Record<string, string | null> = {
  // Names / brands
  בתאל: "bat-el",
  בת: "bat",
  אל: "el",
  "בת-אל": "bat-el",
  לאה: "lea",
  חנימוב: "hanimov",
  מיתוגיה: "mitugia",
  קובי: "kobi",
  נופר: "nofar",
  לוי: "levi",
  קורין: "korin",
  אליהו: "eliyahu",
  אילנית: "ilanit",
  דנה: "dana",
  כהן: "cohen",
  גרשון: "gershon",
  דודשלי: "dodsheli",
  דוד: "david",

  // Beauty / hair / cosmetics
  החלקות: "hachlakot",
  חלקות: "hachlakot",
  החלקה: "hachlaka",
  שיער: null,
  שער: null,
  הסרת: null,
  בלייזר: "laser",
  לייזר: "laser",
  ושיזוף: "tan",
  שיזוף: "tan",
  בהתזה: null,
  קוסמטיקה: "cosmetics",
  לקוסמטיקה: "cosmetics",
  קוסמטי: "cosmetics",
  קוסמטית: "cosmetics",
  קליניקה: "clinic",
  לקליניקה: "clinic",
  המספרה: "barbershop",
  מספרה: "barbershop",

  // Food / local brands
  הפלא: "pele",
  פלא: "pele",
  הגת: "hagat",
  גת: "hagat",

  // Web / digital
  בניית: "websites",
  בניה: "websites",
  אתרים: "websites",
  אתר: "website",
  ודפי: "landing",
  דפי: "landing",
  דף: "page",
  נחיתה: "landing",
  וטכנולוגיה: null,
  טכנולוגיה: "technology",
  טכנולוגיות: "technology",

  // Home / creative / paint
  עולם: null,
  יצירה: "creation",
  בצבע: "paint",
  צבע: "paint",
  צביעה: "paint",
  עיצוב: "design",
  עיצובים: "design",

  // Common filler words
  של: null,
  ו: null,
  עם: null,
  ל: null,
  ב: null,
  לבית: null,
  לביתך: null,
  מתקדמת: null,
  מתקדם: null,
  בעמ: null,
  "בע\"מ": null,

  // Existing known words
  קלאסיק: "classic",
  קלאסי: "classic",
  קלאסית: "classic",
};

const MAX_SLUG_WORDS = 4;
const MAX_SLUG_LENGTH = 56;

const SLUG_FIXUPS: Record<string, string> = {
  kvbi: "kobi",
  kobhi: "kobi",
  klasik: "classic",
  btal: "bat-el",
  hhlkot: "hachlakot",
  hpla: "pele",
  hgt: "hagat",
  ailnit: "ilanit",
  nopr: "nofar",
  loi: "levi",
  alihv: "eliyahu",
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
    .map((word) => {
      if (Object.prototype.hasOwnProperty.call(HEBREW_WORD_OVERRIDES, word)) {
        return HEBREW_WORD_OVERRIDES[word];
      }

      return transliterateHebrewToLatin(word);
    })
    .filter((word): word is string => Boolean(word))
    .slice(0, MAX_SLUG_WORDS);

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

const STRICT_BUSINESS_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Strict format check for an admin-supplied slug: lowercase latin letters,
 * digits, single hyphens between segments; no leading/trailing hyphen, no
 * double hyphens, no other characters. Length-bounded to match the public
 * URL slugs we already generate from business names.
 *
 * The admin slug-correction workflow uses this to reject malformed input
 * before any DB write. Auto-generated slugs (createBusinessSlug) already
 * satisfy this pattern by construction.
 */
export function isValidBusinessSlug(slug: string): boolean {
  if (typeof slug !== "string") return false;
  const candidate = slug.trim();
  if (candidate.length === 0 || candidate.length > MAX_SLUG_LENGTH) {
    return false;
  }
  return STRICT_BUSINESS_SLUG_PATTERN.test(candidate);
}

/**
 * Cheap check that a slug from a URL could belong to a business, before asking
 * the database. Looser on length than {@link isValidBusinessSlug}: generated
 * slugs may carry a uniqueness suffix beyond MAX_SLUG_LENGTH.
 */
export function couldBeBusinessSlug(slug: string): boolean {
  return slug.length <= 80 && STRICT_BUSINESS_SLUG_PATTERN.test(slug);
}
