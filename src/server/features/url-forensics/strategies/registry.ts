/**
 * Registry of all URL forensic strategies executed uniformly over parsed links.
 * Adding a new URL check requires only adding a strategy module and registering it here.
 * Collaborators: src/server/features/url-forensics/service.ts
 * Governs: CODE_QUALITY.md › Strategy Registry Pattern
 */
import { brandLookalikeStrategy } from './brand-lookalike.js';
import { obfuscatedHostStrategy } from './obfuscated-host.js';
import { shortenerRedirectStrategy } from './shortener-redirect.js';
import { suspiciousTldStrategy } from './suspicious-tld.js';
import type { UrlStrategy } from './types.js';

/** Ordered list of active URL forensic strategies. */
export const URL_FORENSIC_STRATEGIES: readonly UrlStrategy[] = [
  brandLookalikeStrategy,
  obfuscatedHostStrategy,
  suspiciousTldStrategy,
  shortenerRedirectStrategy,
];
