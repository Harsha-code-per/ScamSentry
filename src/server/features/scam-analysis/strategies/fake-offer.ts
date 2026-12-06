/**
 * Scam Strategy: detects fraudulent job offers, lottery prizes, and guaranteed daily-income lures.
 * Collaborators: src/server/config/domain-rules.ts, src/server/lib/text.ts
 * Governs: PROBLEM_ALIGNMENT.md › Fake Offers
 */
import { SCAM_RULE_WEIGHTS } from '../../../config/domain-rules.js';
import { extractFirstMatch } from '../../../lib/text.js';
import type { ThreatSignal } from '../../../../shared/types/contracts.js';
import type { ScamStrategy, ScamStrategyContext } from './types.js';

const PRIZE_LURE_PATTERN = /\b(?:lucky draw|claim your prize|claim reward|lottery winner)\b/i;
const CONGRATS_WON_PATTERN = /\bcongratulations[^.\n]{0,25}\b(?:won|winner|selected)\b/i;
const DAILY_INCOME_PATTERN = /\bearn\s+(?:rs\.?|₹|\$)\s?\d+[^.\n]{0,20}daily\b/i;
const TASK_JOB_PATTERN = /\b(?:part[- ]?time job|work from home|telegram task|prepaid task)\b/i;

/** Strategy detecting unrealistic financial rewards, fake job lures, and prize-claim traps. */
export const fakeOfferStrategy: ScamStrategy = {
  id: 'fake-offer',
  evaluate(ctx: ScamStrategyContext): ThreatSignal | null {
    const matchedQuote =
      extractFirstMatch(ctx.combinedText, PRIZE_LURE_PATTERN) ??
      extractFirstMatch(ctx.combinedText, CONGRATS_WON_PATTERN) ??
      extractFirstMatch(ctx.combinedText, DAILY_INCOME_PATTERN) ??
      extractFirstMatch(ctx.combinedText, TASK_JOB_PATTERN);
    if (!matchedQuote) {
      return null;
    }
    return {
      id: 'fake-offer',
      title: 'Unsolicited prize, cashback, or daily-income lure',
      severity: 'high',
      tactic: 'greed_scarcity',
      weight: SCAM_RULE_WEIGHTS.fakeOffer,
      explanation:
        'Unrequested lotteries and high-pay "like/rate tasks" on messaging apps commonly escalate into prepaid deposit traps.',
      matchedQuote,
    };
  },
};
