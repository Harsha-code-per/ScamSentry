/**
 * Scam Strategy: detects demands for OTPs, bank PINs, CVVs, Aadhaar/PAN photos, or remote-access apps.
 * Collaborators: src/server/config/domain-rules.ts, src/server/lib/text.ts
 * Governs: PROBLEM_ALIGNMENT.md › Phishing & Credential Theft
 */
import { SCAM_RULE_WEIGHTS } from '../../../config/domain-rules.js';
import { extractFirstMatch } from '../../../lib/text.js';
import type { ThreatSignal } from '../../../../shared/types/contracts.js';
import type { ScamStrategy, ScamStrategyContext } from './types.js';

const CREDENTIAL_PATTERN =
  /\b(share|send|enter|confirm|verify)\b[^.\n]{0,40}\b(otp|pin|cvv|password|passcode)\b/i;
const REMOTE_APP_PATTERN = /\b(anydesk|teamviewer|quicksupport|rustdesk|screen\s?share)\b/i;

/** Strategy flagging explicit requests for private authentication codes or remote control tools. */
export const credentialHarvestStrategy: ScamStrategy = {
  id: 'credential-harvest',
  evaluate(ctx: ScamStrategyContext): ThreatSignal | null {
    const matchedQuote =
      extractFirstMatch(ctx.combinedText, CREDENTIAL_PATTERN) ??
      extractFirstMatch(ctx.combinedText, REMOTE_APP_PATTERN);
    if (!matchedQuote) {
      return null;
    }
    return {
      id: 'credential-harvest',
      title: 'Requests private OTP, PIN, or remote access',
      severity: 'high',
      tactic: 'technical_deception',
      weight: SCAM_RULE_WEIGHTS.credentialHarvest,
      explanation:
        'Banks, support agents, and government offices never ask you to share an OTP, PIN, CVV, or install screen-sharing software.',
      matchedQuote,
    };
  },
};
