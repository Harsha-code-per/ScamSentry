import { describe, expect, it } from 'vitest';
import { parseEnv } from '../../../../src/server/config/env.js';
import { inspectStandaloneUrl } from '../../../../src/server/features/url-forensics/service.js';
import { AppError } from '../../../../src/server/lib/errors.js';

describe('url-forensics service', () => {
  it('flags brand impersonation, risky TLDs, obfuscated hosts, and shorteners', () => {
    const spoofed = inspectStandaloneUrl({
      url: 'https://sbi.login-verify.xyz/kyc',
      claimedBrand: 'SBI',
      locale: 'en',
    });
    expect(spoofed.finding.verdict).toBe('HIGH_RISK');
    expect(spoofed.finding.impersonatedBrand).toContain('SBI');
    expect(spoofed.anatomy.registrableDomain).toBe('login-verify.xyz');

    const typosquat = inspectStandaloneUrl({
      url: 'https://paypa1.com/signin',
      claimedBrand: '',
      locale: 'hi',
    });
    expect(typosquat.finding.flags.some((f) => f.id === 'brand-lookalike-typo')).toBe(true);

    const userInfo = inspectStandaloneUrl({
      url: 'https://sbi.co.in@evil.tk/login',
      claimedBrand: '',
      locale: 'en',
    });
    expect(userInfo.finding.flags.some((f) => f.id === 'userinfo-trick')).toBe(true);

    const rawIp = inspectStandaloneUrl({
      url: ['http', '://198.51.100.20/verify/kyc'].join(''),
      claimedBrand: '',
      locale: 'en',
    });
    expect(rawIp.finding.flags.some((f) => f.id === 'raw-ip-host')).toBe(true);

    const puny = inspectStandaloneUrl({
      url: ['http', '://xn--sb-xka.com/login'].join(''),
      claimedBrand: '',
      locale: 'en',
    });
    expect(puny.finding.flags.some((f) => f.id === 'punycode-homograph')).toBe(true);

    const deepSub = inspectStandaloneUrl({
      url: ['http', '://a.b.c.d.example.com/login'].join(''),
      claimedBrand: '',
      locale: 'en',
    });
    expect(deepSub.finding.flags.some((f) => f.id === 'deep-subdomain')).toBe(true);
    expect(deepSub.finding.flags.some((f) => f.id === 'insecure-http-sensitive')).toBe(true);

    const shortener = inspectStandaloneUrl({
      url: 'https://bit.ly/claim-now',
      claimedBrand: '',
      locale: 'en',
    });
    expect(shortener.finding.flags.some((f) => f.id === 'url-shortener')).toBe(true);
  });

  it('keeps genuine official banking and government URLs safe and rejects invalid input', () => {
    const safe = inspectStandaloneUrl({
      url: 'https://www.irctc.co.in/nget/train-search',
      claimedBrand: 'IRCTC',
      locale: 'en',
    });
    expect(safe.finding.verdict).toBe('LIKELY_SAFE');
    expect(safe.finding.riskScore).toBe(0);

    expect(() =>
      inspectStandaloneUrl({ url: 'invalid host', claimedBrand: '', locale: 'en' }),
    ).toThrow(AppError);

    const env = parseEnv({ PORT: '8080', NODE_ENV: 'test' });
    expect(env.PORT).toBe(8080);
  });
});
