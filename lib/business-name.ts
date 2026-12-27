// Quotes a business name for use inside a sentence. Some names are ordinary
// words ("כל זר" also means "any stranger"), so without the marks the sentence
// reads as if it is not about a business at all. Headings, page titles, labels
// and structured-data `name` fields show the name alone and don't need this.
const ALREADY_QUOTED = /^["״”“„].*["״”“]$/;

export function quoteBusinessName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length === 0 || ALREADY_QUOTED.test(trimmed)) {
    return trimmed;
  }
  return `״${trimmed}״`;
}
