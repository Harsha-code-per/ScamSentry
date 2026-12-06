/**
 * Scam Strategy: escalates risk when embedded URLs fail lookalike, shortener, or obfuscation checks.
 * Collaborators: src/server/features/url-forensics/service.ts, src/server/config/domain-rules.ts
 * Governs: PROBLEM_ALIGNMENT.md › Phishing Messages & Fraudulent Websites
 */
import { SCAM_RULE_WEIGHTS } from '../../../config/domain-rules.js';
import type { ThreatSignal, UrlFinding } from '../../../../shared/types/contracts.js';
import type { ScamStrategy, ScamStrategyContext } from './types.js';

function pickHighestRiskUrl(urlFindings: readonly UrlFinding[]): UrlFinding | null {
  let highest: UrlFinding | null = null;
  for (const finding of urlFindings) {
    if (!highest || finding.riskScore > highest.riskScore) {
      highest = finding;
    }
  }
  return highest;
}

/** Strategy linking suspicious or spoofed URL findings into the message threat assessment. */
export const phishingLinkStrategy: ScamStrategy = {
  id: 'phishing-link',
  evaluate(ctx: ScamStrategyContext): ThreatSignal | null {
    const topUrl = pickHighestRiskUrl(ctx.urlFindings);
    if (!topUrl || topUrl.verdict === 'LIKELY_SAFE') {
      return null;
    }
    const isHigh = topUrl.verdict === 'HIGH_RISK';
    const firstFlag = topUrl.flags[0]?.detail ?? 'Domain exhibits deceptive phishing indicators.';
    return {
      id: 'phishing-link',
      title: isHigh
        ? `High-risk deceptive link (${topUrl.hostname})`
        : `Unverified or masked link (${topUrl.hostname})`,
      severity: isHigh ? 'high' : 'medium',
      tactic: 'technical_deception',
      weight: isHigh ? SCAM_RULE_WEIGHTS.phishingLinkHigh : SCAM_RULE_WEIGHTS.phishingLinkMedium,
      explanation: firstFlag,
      matchedQuote: topUrl.rawUrl,
    };
  },
};
