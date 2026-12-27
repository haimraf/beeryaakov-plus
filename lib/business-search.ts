import { SEARCH_CONCEPTS } from "@/lib/search-concepts";

export type SearchableFields = {
  /** Output of `normalizeSearchText` over the card's searchable fields. */
  haystack: string;
  /** Output of `compactSearchText` over the business name. */
  compactName: string;
  /** The category exactly as stored on the business. */
  category: string;
};

// Expanded before the quotes go, or רו"ח would read as "רוח" (as in cupping).
const ABBREVIATIONS: ReadonlyArray<readonly [RegExp, string]> = [
  [/רו(?:["״“”]|['׳’]{2})ח/g, "רואה חשבון"],
  [/עו(?:["״“”]|['׳’]{2})ד/g, "עורך דין"],
];
const QUOTE_MARKS = /['"`´‘’‚‛“”„‟׳״]/g;
const COMBINING_MARKS = /\p{M}/gu;
const SEPARATORS = /[^\p{L}\p{N}]+/gu;

/**
 * Make text comparable however it was typed: geresh and gershayim (Hebrew or
 * keyboard quotes) and niqqud are dropped, and maqaf, hyphens and other
 * punctuation count as a space.
 */
export function normalizeSearchText(value: string): string {
  const expanded = ABBREVIATIONS.reduce(
    (text, [pattern, words]) => text.replace(pattern, words),
    value.normalize("NFKC")
  );
  return expanded
    .toLowerCase()
    .replace(QUOTE_MARKS, "")
    .replace(COMBINING_MARKS, "")
    .replace(SEPARATORS, " ")
    .trim();
}

/** The same text without spaces, so "סופרפארם" finds "סופר־פארם". */
export function compactSearchText(value: string): string {
  return normalizeSearchText(value).replace(/ /g, "");
}

const MIN_COMPACT_LENGTH = 4;
const MIN_PREFIX_LENGTH = 4;

const CONCEPTS = SEARCH_CONCEPTS.map((concept) => ({
  terms: concept.terms.map(normalizeSearchText),
  phrases: concept.phrases.map(normalizeSearchText),
  exceptCategories: new Set(concept.exceptCategories ?? []),
}));

type Concept = (typeof CONCEPTS)[number];

function offers(item: SearchableFields, concept: Concept): boolean {
  return (
    !concept.exceptCategories.has(item.category) &&
    concept.phrases.some((phrase) => item.haystack.includes(phrase))
  );
}

function hasWholeWord(haystack: string, text: string): boolean {
  return ` ${haystack} `.includes(` ${text} `);
}

/** One word or phrase against one card. */
function matchesText(item: SearchableFields, text: string): boolean {
  const concepts = CONCEPTS.filter((concept) => concept.terms.includes(text));
  if (concepts.length > 0) {
    // For a word we know, a coincidence inside a longer word doesn't count:
    // "צבעי" is a painter, not "צבעים", and "זר" isn't part of "מזרנים".
    return (
      hasWholeWord(item.haystack, text) ||
      concepts.some((concept) => offers(item, concept))
    );
  }
  return (
    item.haystack.includes(text) ||
    (text.length >= MIN_COMPACT_LENGTH &&
      item.compactName.includes(text.replace(/ /g, "")))
  );
}

// Every card here serves Be'er Ya'akov, so naming the town narrows nothing.
const TOWN = /(^| )ב?באר יעקב(?= |$)/g;

/**
 * Filter businesses by what a resident typed. Each step runs only when the
 * one before it found nothing, so the looser steps can rescue an empty
 * search but never add noise to one that already works.
 */
export function searchBusinesses<T extends SearchableFields>(
  items: readonly T[],
  query: string
): T[] {
  if (query.trim().length === 0) {
    return [...items];
  }
  const text = normalizeSearchText(query);
  if (text.length === 0) {
    return [];
  }

  // 1. The words as typed, or a known everyday word for the same service.
  const direct = items.filter((item) => matchesText(item, text));
  if (direct.length > 0) {
    return direct;
  }

  // 2. The same search without the town's name.
  const local = text.replace(TOWN, "").trim();
  if (local.length > 0 && local !== text) {
    return searchBusinesses(items, local);
  }

  // 3. A known word that is still being typed ("חשמלא").
  if (text.length >= MIN_PREFIX_LENGTH) {
    const started = CONCEPTS.filter((concept) =>
      concept.terms.some((term) => term.startsWith(text))
    );
    const completed = items.filter((item) =>
      started.some((concept) => offers(item, concept))
    );
    if (completed.length > 0) {
      return completed;
    }
  }

  // 4. All the words, in any order and place on the card.
  const words = text.split(" ");
  return words.length > 1
    ? items.filter((item) => words.every((word) => matchesText(item, word)))
    : [];
}
