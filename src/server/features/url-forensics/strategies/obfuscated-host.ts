/**
 * URL Strategy: detects obfuscated hosts (raw IPv4, userinfo @ trick, punycode, insecure HTTP login paths).
 * Collaborators: src/server/features/url-forensics/strategies/registry.ts
 * Governs: PROBLEM_ALIGNMENT.md › Fraudulent Websites
 */
import { URL_RULE_WEIGHTS } from '../../../config/domain-rules.js';
import type { ParsedUrlParts } from '../../../lib/url-parser.js';
import type { UrlFlag, UrlStrategy, UrlStrategyContext } from './types.js';

const SENSITIVE_PATH_REGEX = /(login|verify|kyc|update|bank|upi|wallet|claim|refund)/i;

function checkTechnicalObfuscation(url: ParsedUrlParts): UrlFlag | null {
  if (url.hasUserInfo) {
    return {
      id: 'userinfo-trick',
      label: 'Embedded "@" credential deception',
      severity: 'high',
      weight: URL_RULE_WEIGHTS.userinfoTrick,
      detail:
        'URL includes userinfo before "@" so browsers connect to a different host than the left text implies.',
    };
  }
  if (/^\d+\.\d+\.\d+\.\d+$/.test(url.hostname)) {
    return {
      id: 'raw-ip-host',
      label: 'Raw IP address instead of domain',
      severity: 'high',
      weight: URL_RULE_WEIGHTS.rawIpHost,
      detail: `Legitimate banks and portals do not direct users to raw numeric IP hosts (${url.hostname}).`,
    };
  }
  return null;
}

function checkEncodingAndTransport(url: ParsedUrlParts): UrlFlag | null {
  if (url.hostname.includes('xn--')) {
    return {
      id: 'punycode-homograph',
      label: 'Punycode / homograph characters',
      severity: 'high',
      weight: URL_RULE_WEIGHTS.punycodeHomograph,
      detail:
        'Domain uses internationalized Punycode ("xn--") which can disguise visually identical characters.',
    };
  }
  if (url.protocol === 'http' && SENSITIVE_PATH_REGEX.test(url.path + url.hostname)) {
    return {
      id: 'insecure-http-sensitive',
      label: 'Unencrypted HTTP on sensitive path',
      severity: 'medium',
      weight: URL_RULE_WEIGHTS.insecureHttpSensitive,
      detail: 'Uses plain HTTP without TLS encryption on a login, verification, or payment path.',
    };
  }
  return null;
}

/** Strategy detecting technical URL obfuscation and insecure credential transport. */
export const obfuscatedHostStrategy: UrlStrategy = {
  id: 'obfuscated-host',
  evaluate(ctx: UrlStrategyContext): UrlFlag | null {
    return checkTechnicalObfuscation(ctx.url) ?? checkEncodingAndTransport(ctx.url);
  },
};
