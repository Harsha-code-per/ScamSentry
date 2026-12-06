/**
 * Pure text normalization, edit-distance, and verbatim-quote verification utilities.
 * Centralizes string helpers so domain strategies never duplicate matching or distance logic.
 * Collaborators: src/server/features/scam-analysis/*, src/server/features/url-forensics/*
 * Governs: CODE_QUALITY.md › Zero Duplication, SECURITY.md › Verbatim Quote Grounding
 */

const QUOTE_MAX_CHARS = 120;

/** Find the first regex match in text and return its exact verbatim substring. */
export function extractFirstMatch(text: string, pattern: RegExp): string | null {
  const match = pattern.exec(text);
  if (!match) {
    return null;
  }
  const value = match[0].trim();
  return value.length > QUOTE_MAX_CHARS ? value.slice(0, QUOTE_MAX_CHARS) : value;
}

/** Keep only AI-supplied quotes that appear verbatim (case-insensitive) in the original text. */
export function filterVerbatimQuotes(
  quotes: readonly string[],
  sourceText: string,
): readonly string[] {
  const lowerSource = sourceText.toLowerCase();
  const kept: string[] = [];
  for (const quote of quotes) {
    const trimmed = quote.trim();
    if (trimmed.length >= 2 && lowerSource.includes(trimmed.toLowerCase())) {
      kept.push(trimmed);
    }
  }
  return kept;
}

function advanceEditRow(prev: number[], leftChar: string, right: string): void {
  let diag = prev[0] ?? 0;
  prev[0] = diag + 1;
  for (let col = 1; col <= right.length; col += 1) {
    const saved = prev[col] ?? 0;
    const cost = leftChar === right.charAt(col - 1) ? 0 : 1;
    const top = saved + 1;
    const leftCell = (prev[col - 1] ?? 0) + 1;
    prev[col] = Math.min(top, leftCell, diag + cost);
    diag = saved;
  }
}

/** Compute Levenshtein edit distance between two normalized strings for lookalike detection. */
export function levenshteinDistance(left: string, right: string): number {
  const prev = Array.from({ length: right.length + 1 }, (_, col) => col);
  for (let row = 0; row < left.length; row += 1) {
    advanceEditRow(prev, left.charAt(row), right);
  }
  return prev[right.length] ?? 0;
}
