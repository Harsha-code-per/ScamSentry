/**
 * Scam Strategy: detects artificial time pressure, account-suspension threats, and arrest/legal coercion.
 * Collaborators: src/server/config/domain-rules.ts, src/server/lib/text.ts
 * Governs: PROBLEM_ALIGNMENT.md › Social Engineering & Phishing
 */
import { SCAM_RULE_WEIGHTS } from '../../../config/domain-rules.js';
import { extractFirstMatch } from '../../../lib/text.js';
import type { ThreatSignal } from '../../../../shared/types/contracts.js';
import type { ScamStrategy, ScamStrategyContext } from './types.js';

const HOURS_URGENCY_PATTERN = /\bwithin\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)\b/i;
const DEADLINE_URGENCY_PATTERN =
  /\b(?:suspended tonight|blocked today|final warning|expire today)\b/i;
const BLOCK_THREAT_PATTERN = /\baccount\s+will\s+be\s+(?:blocked|suspended|frozen)\b/i;
const LEGAL_COERCION_PATTERN = /\b(?:digital arrest|cbi|narcotics|customs parcel|legal action)\b/i;

/** Strategy identifying engineered urgency and fear-based compliance pressure. */
export const urgencyCoercionStrategy: ScamStrategy = {
  id: 'urgency-coercion',
  evaluate(ctx: ScamStrategyContext): ThreatSignal | null {
    const coercionQuote =
      extractFirstMatch(ctx.combinedText, BLOCK_THREAT_PATTERN) ??
      extractFirstMatch(ctx.combinedText, LEGAL_COERCION_PATTERN);
    const urgencyQuote =
      extractFirstMatch(ctx.combinedText, HOURS_URGENCY_PATTERN) ??
      extractFirstMatch(ctx.combinedText, DEADLINE_URGENCY_PATTERN);
    const matchedQuote = coercionQuote ?? urgencyQuote;
    if (!matchedQuote) {
      return null;
    }
    return {
      id: 'urgency-coercion',
      title: coercionQuote
        ? 'Uses threat of block, penalty, or legal action'
        : 'Creates artificial countdown urgency',
      severity: coercionQuote ? 'high' : 'medium',
      tactic: coercionQuote ? 'fear_coercion' : 'urgency',
      weight: SCAM_RULE_WEIGHTS.urgencyCoercion,
      explanation:
        'Scammers push sudden deadlines or threats of arrest and account closure so you act before verifying.',
      matchedQuote,
    };
  },
};
