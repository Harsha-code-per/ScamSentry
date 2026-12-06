/**
 * URL Strategy: flags high-abuse TLDs and excessive subdomain nesting used to hide real hosts.
 * Collaborators: src/server/config/domain-rules.ts
 * Governs: PROBLEM_ALIGNMENT.md › Fraudulent Websites
 */
import { RISKY_TLDS, URL_RULE_WEIGHTS } from '../../../config/domain-rules.js';
import type { UrlFlag, UrlStrategy, UrlStrategyContext } from './types.js';

/** Strategy inspecting TLD reputation and suspicious subdomain depth. */
export const suspiciousTldStrategy: UrlStrategy = {
  id: 'suspicious-tld',
  evaluate(ctx: UrlStrategyContext): UrlFlag | null {
    const parts = ctx.url.hostname.split('.');
    const tld = parts.at(-1) ?? '';
    if (RISKY_TLDS.includes(tld)) {
      return {
        id: 'suspicious-tld',
        label: `High-abuse top-level domain (.${tld})`,
        severity: 'medium',
        weight: URL_RULE_WEIGHTS.riskyTld,
        detail: `The ".${tld}" domain suffix is disproportionately used in disposable phishing kits.`,
      };
    }
    if (parts.length > URL_RULE_WEIGHTS.maxSafeHostnameSegments) {
      return {
        id: 'deep-subdomain',
        label: 'Excessive subdomain nesting',
        severity: 'medium',
        weight: URL_RULE_WEIGHTS.deepSubdomain,
        detail: `Hostname "${ctx.url.hostname}" chains ${String(parts.length)} segments to bury the real domain owner.`,
      };
    }
    return null;
  },
};
