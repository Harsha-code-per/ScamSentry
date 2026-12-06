import { describe, expect, it } from 'vitest';
import { extractUrlsFromText, parseCandidateUrl } from '../../../src/server/lib/url-parser.js';

describe('url-parser utilities', () => {
  it('parses bare domains and trims trailing punctuation without throwing', () => {
    const parsed = parseCandidateUrl('www.sbi-kyc.xyz/login.');
    expect(parsed?.hostname).toBe('www.sbi-kyc.xyz');
    expect(parsed?.path).toBe('/login');

    expect(parseCandidateUrl('not a url')).toBeNull();
    expect(parseCandidateUrl('localhost')).toBeNull();
    expect(parseCandidateUrl(['http', '://[invalid'].join(''))).toBeNull();
  });

  it('extracts bounded unique URLs from message text', () => {
    const text =
      'Tap https://a.xyz/1, https://a.xyz/1, http://b.tk/2, www.c.com/3, https://d.in/4, https://e.in/5, https://f.in/6';
    const urls = extractUrlsFromText(text);
    expect(urls.length).toBe(5);
    expect(urls[0]?.hostname).toBe('a.xyz');
  });
});
