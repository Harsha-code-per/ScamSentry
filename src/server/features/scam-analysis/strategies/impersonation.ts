/**
 * Scam Strategy: detects authority pretexting, KYC panic, and family/colleague emergency impersonation.
 * Collaborators: src/server/config/domain-rules.ts, src/server/lib/text.ts
 * Governs: PROBLEM_ALIGNMENT.md › Social Engineering & Suspicious Emails
 */
import { SCAM_RULE_WEIGHTS } from '../../../config/domain-rules.js';
import { extractFirstMatch } from '../../../lib/text.js';
import type { ThreatSignal } from '../../../../shared/types/contracts.js';
import type { ScamStrategy, ScamStrategyContext } from './types.js';

const FAMILY_PRETEXT_PATTERN =
  /\b(?:new number|lost my phone|stuck at airport|stuck in hospital)\b/i;
const SECRECY_PATTERN = /\b(?:don'?t tell anyone|keep this confidential|stay on video call)\b/i;
const KYC_PRETEXT_PATTERN = /\bdear customer[^.\n]{0,30}\b(?:kyc|pan|aadhaar)\b/i;
const HR_PRETEXT_PATTERN = /\b(?:hr manager here|recruitment team)\b/i;

/** Strategy identifying social-engineering identity pretexts and secrecy pressure. */
export const impersonationStrategy: ScamStrategy = {
  id: 'impersonation',
  evaluate(ctx: ScamStrategyContext): ThreatSignal | null {
    const secrecyQuote =
      extractFirstMatch(ctx.combinedText, SECRECY_PATTERN) ??
      extractFirstMatch(ctx.combinedText, FAMILY_PRETEXT_PATTERN);
    const pretextQuote =
      extractFirstMatch(ctx.combinedText, KYC_PRETEXT_PATTERN) ??
      extractFirstMatch(ctx.combinedText, HR_PRETEXT_PATTERN);
    const matchedQuote = secrecyQuote ?? pretextQuote;
    if (!matchedQuote) {
      return null;
    }
    return {
      id: 'impersonation',
      title: secrecyQuote
        ? 'Emergency pretext or secrecy demand'
        : 'Generic authority or KYC update pretext',
      severity: 'medium',
      tactic: secrecyQuote ? 'secrecy_isolation' : 'authority',
      weight: SCAM_RULE_WEIGHTS.impersonation,
      explanation:
        'Impersonators pose as relatives with a "new number" or banks sending generic "Dear Customer" KYC warnings to bypass skepticism.',
      matchedQuote,
    };
  },
};
