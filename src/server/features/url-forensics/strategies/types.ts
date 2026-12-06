/**
 * Strategy contract for URL forensic checks.
 * Each rule evaluates parsed URL parts and returns a structured flag or null.
 * Collaborators: src/server/features/url-forensics/strategies/registry.ts
 * Governs: CODE_QUALITY.md › Strategy Registry Pattern
 */
import type { ParsedUrlParts } from '../../../lib/url-parser.js';

/** Individual forensic flag raised for an inspected URL. */
export interface UrlFlag {
  readonly id: string;
  readonly label: string;
  readonly severity: 'high' | 'medium' | 'low';
  readonly weight: number;
  readonly detail: string;
  readonly matchedBrand?: string;
}

/** Input context passed to each URL forensic strategy. */
export interface UrlStrategyContext {
  readonly url: ParsedUrlParts;
  readonly claimedBrand: string;
}

/** Strategy interface implemented by every URL forensic rule. */
export interface UrlStrategy {
  readonly id: string;
  evaluate(ctx: UrlStrategyContext): UrlFlag | null;
}
