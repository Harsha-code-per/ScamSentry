/**
 * Scam Strategy: detects UPI collect/QR refund traps, prepaid fee requests, and gift-card/crypto demands.
 * Collaborators: src/server/config/domain-rules.ts, src/server/lib/text.ts
 * Governs: PROBLEM_ALIGNMENT.md › Payment & UPI Scams
 */
import { SCAM_RULE_WEIGHTS } from '../../../config/domain-rules.js';
import { extractFirstMatch } from '../../../lib/text.js';
import type { ThreatSignal } from '../../../../shared/types/contracts.js';
import type { ScamStrategy, ScamStrategyContext } from './types.js';

const UPI_RECEIVE_TRAP_PATTERN =
  /\b(scan\s?qr|enter\s+upi\s*pin|approve\s+collect)\b[^.\n]{0,45}\b(receive|refund|cashback|credit)\b/i;
const FEE_PAYMENT_PATTERN =
  /\b(pay|deposit|transfer|send)\b[^.\n]{0,40}\b(registration\s+fee|processing\s+fee|security\s+deposit|gift\s+card|usdt|urgent\s+upi)\b/i;

/** Strategy detecting deceptive payment-rail instructions designed to trick victims into paying. */
export const paymentTrapStrategy: ScamStrategy = {
  id: 'payment-trap',
  evaluate(ctx: ScamStrategyContext): ThreatSignal | null {
    const matchedQuote =
      extractFirstMatch(ctx.combinedText, UPI_RECEIVE_TRAP_PATTERN) ??
      extractFirstMatch(ctx.combinedText, FEE_PAYMENT_PATTERN);
    if (!matchedQuote) {
      return null;
    }
    return {
      id: 'payment-trap',
      title: 'Deceptive payment or UPI collect trap',
      severity: 'high',
      tactic: 'greed_scarcity',
      weight: SCAM_RULE_WEIGHTS.paymentTrap,
      explanation:
        'Receiving money on UPI never requires scanning a QR code, entering your PIN, or paying an advance processing fee.',
      matchedQuote,
    };
  },
};
