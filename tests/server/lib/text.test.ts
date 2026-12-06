import { describe, expect, it } from 'vitest';
import {
  extractFirstMatch,
  filterVerbatimQuotes,
  levenshteinDistance,
} from '../../../src/server/lib/text.js';

describe('text utilities', () => {
  it('extracts truncated matches and keeps only verbatim quotes present in source', () => {
    const longLine = 'a'.repeat(150);
    expect(extractFirstMatch(longLine, /a+/)?.length).toBe(120);
    expect(extractFirstMatch('clean text', /otp/i)).toBeNull();

    const kept = filterVerbatimQuotes(
      ['Share OTP now', 'Invented quote', 'x'],
      'Please share otp now to verify.',
    );
    expect(kept).toEqual(['Share OTP now']);
  });

  it('computes accurate Levenshtein edit distance for lookalike domains', () => {
    expect(levenshteinDistance('paypal', 'paypa1')).toBe(1);
    expect(levenshteinDistance('irctc', 'irctc')).toBe(0);
    expect(levenshteinDistance('sbi', 'hdfc')).toBe(4);
  });
});
