const HEBREW_DIACRITICS = /[\u0591-\u05c7]/g;
const INVISIBLE_DIRECTION_MARKS = /[\u200e\u200f\u202a-\u202e]/g;
const PUNCTUATION = /["'׳״.,;:!?()[\]{}|/\\_+\-=–—·•]+/g;

export function normalizePublicNoteText(value: string | null | undefined): string {
  return (value ?? "")
    .normalize("NFKC")
    .replace(HEBREW_DIACRITICS, "")
    .replace(INVISIBLE_DIRECTION_MARKS, "")
    .replace(PUNCTUATION, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isSamePublicNoteText(
  value: string,
  comparison: string | null | undefined
): boolean {
  const normalizedValue = normalizePublicNoteText(value);
  const normalizedComparison = normalizePublicNoteText(comparison);

  return (
    normalizedValue.length > 0 &&
    normalizedComparison.length > 0 &&
    normalizedValue === normalizedComparison
  );
}

export function publicNoteContainsSameText(
  value: string,
  comparison: string | null | undefined
): boolean {
  const normalizedValue = normalizePublicNoteText(value);
  const normalizedComparison = normalizePublicNoteText(comparison);

  if (normalizedValue.length === 0 || normalizedComparison.length === 0) {
    return false;
  }

  const shorter =
    normalizedValue.length <= normalizedComparison.length
      ? normalizedValue
      : normalizedComparison;
  const longer =
    normalizedValue.length > normalizedComparison.length
      ? normalizedValue
      : normalizedComparison;

  return shorter.length >= 12 && longer.includes(shorter);
}
