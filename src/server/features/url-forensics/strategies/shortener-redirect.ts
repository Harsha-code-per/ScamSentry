/**
 * URL Strategy: detects URL shorteners that mask the final destination before clicking.
 * Collaborators: src/server/config/domain-rules.ts
 * Governs: PROBLEM_ALIGNMENT.md › Phishing & Fraudulent Websites
 */
import { URL_RULE_WEIGHTS, URL_SHORTENER_HOSTS } from '../../../config/domain-rules.js';
import type { UrlFlag, UrlStrategy, UrlStrategyContext } from './types.js';

/** Strategy flagging opaque link shorteners that hide destination domains. */
export const shortenerRedirectStrategy: UrlStrategy = {
  id: 'shortener-redirect',
  evaluate(ctx: UrlStrategyContext): UrlFlag | null {
    if (!URL_SHORTENER_HOSTS.includes(ctx.url.hostname)) {
      return null;
    }
    return {
      id: 'url-shortener',
      label: 'Masked shortened URL',
      severity: 'medium',
      weight: URL_RULE_WEIGHTS.shortenerRedirect,
      detail: `Link uses "${ctx.url.hostname}" which hides the real landing website until opened.`,
    };
  },
};
