/**
 * Registry aggregating all deterministic scam detection strategies.
 * Collaborators: src/server/features/scam-analysis/service.ts
 * Governs: CODE_QUALITY.md › Strategy Registry Pattern
 */
import { credentialHarvestStrategy } from './credential-harvest.js';
import { fakeOfferStrategy } from './fake-offer.js';
import { impersonationStrategy } from './impersonation.js';
import { paymentTrapStrategy } from './payment-trap.js';
import { phishingLinkStrategy } from './phishing-link.js';
import type { ScamStrategy } from './types.js';
import { urgencyCoercionStrategy } from './urgency-coercion.js';

/** Ordered list of active deterministic scam-analysis strategies. */
export const SCAM_ANALYSIS_STRATEGIES: readonly ScamStrategy[] = [
  credentialHarvestStrategy,
  paymentTrapStrategy,
  phishingLinkStrategy,
  fakeOfferStrategy,
  urgencyCoercionStrategy,
  impersonationStrategy,
];
