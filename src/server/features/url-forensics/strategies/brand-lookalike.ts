/**
 * URL Strategy: detects brand impersonation via subdomain spoofing and lookalike edit distance.
 * Distinguishes legitimate official domains (and subdomains) from lookalike registrations.
 * Collaborators: src/server/config/domain-rules.ts, src/server/lib/text.ts
 * Governs: PROBLEM_ALIGNMENT.md › Fraudulent Websites
 */
import {
  PROTECTED_BRANDS,
  URL_RULE_WEIGHTS,
  type ProtectedBrand,
} from '../../../config/domain-rules.js';
import { BRAND_SIMILARITY_MAX_DISTANCE } from '../../../config/limits.js';
import { levenshteinDistance } from '../../../lib/text.js';
import type { UrlFlag, UrlStrategy, UrlStrategyContext } from './types.js';

function isOfficialDomain(hostname: string, brand: ProtectedBrand): boolean {
  return brand.officialDomains.some(
    (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
  );
}

function getRegistrableLabel(hostname: string): string {
  const parts = hostname.split('.');
  if (
    parts.length >= 3 &&
    (parts.at(-2) === 'co' || parts.at(-2) === 'gov' || parts.at(-2) === 'org')
  ) {
    return parts.at(-3) ?? hostname;
  }
  return parts.at(-2) ?? hostname;
}

function matchesKeywordSpoof(hostname: string, brand: ProtectedBrand): boolean {
  if (isOfficialDomain(hostname, brand)) {
    return false;
  }
  return brand.keywords.some((kw) => hostname.includes(kw));
}

function matchesTyposquat(hostname: string, brand: ProtectedBrand): boolean {
  if (isOfficialDomain(hostname, brand)) {
    return false;
  }
  const hostLabel = getRegistrableLabel(hostname);
  return brand.officialDomains.some((official) => {
    const officialLabel = getRegistrableLabel(official);
    if (hostLabel.length < 4 || officialLabel.length < 4) {
      return false;
    }
    const distance = levenshteinDistance(hostLabel, officialLabel);
    return distance > 0 && distance <= BRAND_SIMILARITY_MAX_DISTANCE;
  });
}

/** Strategy checking whether a hostname impersonates a protected banking, transit, or govt brand. */
export const brandLookalikeStrategy: UrlStrategy = {
  id: 'brand-lookalike',
  evaluate(ctx: UrlStrategyContext): UrlFlag | null {
    const { hostname } = ctx.url;
    for (const brand of PROTECTED_BRANDS) {
      if (matchesKeywordSpoof(hostname, brand)) {
        return {
          id: 'brand-lookalike-keyword',
          label: `Brand impersonation (${brand.brand})`,
          severity: 'high',
          weight: URL_RULE_WEIGHTS.brandImpersonation,
          matchedBrand: brand.brand,
          detail: `Domain "${hostname}" uses "${brand.brand}" terms but is not an official domain (${brand.officialDomains.join(', ')}).`,
        };
      }
      if (matchesTyposquat(hostname, brand)) {
        return {
          id: 'brand-lookalike-typo',
          label: `Lookalike domain (${brand.brand})`,
          severity: 'high',
          weight: URL_RULE_WEIGHTS.typosquat,
          matchedBrand: brand.brand,
          detail: `Domain "${hostname}" closely mimics official "${brand.brand}" domain spelling.`,
        };
      }
    }
    return null;
  },
};
