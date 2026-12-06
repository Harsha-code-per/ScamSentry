/**
 * Pure deterministic scam-analysis engine combining URL forensics with text-signal strategies.
 * Produces bounded risk scores, verdicts, channel classification, and psychological tactic telemetry.
 * Collaborators: src/server/features/scam-analysis/strategies/registry.ts, src/server/features/url-forensics/service.ts
 * Governs: CODE_QUALITY.md › Functional Core, PROBLEM_ALIGNMENT.md › Detect & Explain
 */
import type {
  AnalyzeThreatRequest,
  RiskVerdict,
  TacticKind,
  ThreatChannel,
  ThreatSignal,
  UrlFinding,
} from '../../../shared/types/contracts.js';
import {
  HIGH_RISK_THRESHOLD,
  MAX_RISK_SCORE,
  SUSPICIOUS_RISK_THRESHOLD,
} from '../../config/limits.js';
import { extractUrlsFromText, parseCandidateUrl } from '../../lib/url-parser.js';
import { evaluateParsedUrl } from '../url-forensics/service.js';
import { SCAM_ANALYSIS_STRATEGIES } from './strategies/registry.js';

const ALL_TACTICS: readonly TacticKind[] = [
  'urgency',
  'authority',
  'fear_coercion',
  'greed_scarcity',
  'secrecy_isolation',
  'technical_deception',
];

/** Pure deterministic evaluation output passed to AI explanation and action planning. */
export interface DeterministicThreatAssessment {
  readonly detectedChannel: ThreatChannel;
  readonly riskScore: number;
  readonly verdict: RiskVerdict;
  readonly confidenceLabel: 'High' | 'Moderate' | 'Baseline';
  readonly signals: readonly ThreatSignal[];
  readonly urlFindings: readonly UrlFinding[];
  readonly tacticBreakdown: readonly {
    readonly tactic: TacticKind;
    readonly score: number;
    readonly active: boolean;
  }[];
}

function collectUrlFindings(request: AnalyzeThreatRequest): readonly UrlFinding[] {
  const combined = `${request.content} ${request.claimedSenderOrUrl}`.trim();
  const extracted = [...extractUrlsFromText(combined)];
  const senderUrl = parseCandidateUrl(request.claimedSenderOrUrl);
  if (senderUrl && !extracted.some((item) => item.hostname === senderUrl.hostname)) {
    extracted.push(senderUrl);
  }
  return extracted.map((parsed) => evaluateParsedUrl(parsed));
}

interface ChannelInput {
  readonly requested: ThreatChannel;
  readonly signals: readonly ThreatSignal[];
  readonly content: string;
  readonly urlCount: number;
}

function resolveChannel(input: ChannelInput): ThreatChannel {
  const { requested, signals, content, urlCount } = input;
  if (requested !== 'auto') {
    return requested;
  }
  const ids = new Set(signals.map((s) => s.id));
  if (ids.has('fake-offer')) {
    return 'fake_offer';
  }
  if (content.trim().split(/\s+/).length <= 2 && urlCount > 0) {
    return 'fraudulent_website';
  }
  if (/\b(?:subject:|from:|dear\s+customer|invoice\s+attached)/i.test(content)) {
    return 'suspicious_email';
  }
  if (ids.has('impersonation') || ids.has('payment-trap')) {
    return 'social_engineering';
  }
  return 'phishing_message';
}

function resolveVerdict(score: number): RiskVerdict {
  if (score >= HIGH_RISK_THRESHOLD) {
    return 'HIGH_RISK';
  }
  if (score >= SUSPICIOUS_RISK_THRESHOLD) {
    return 'SUSPICIOUS';
  }
  return 'LIKELY_SAFE';
}

function resolveConfidence(signals: readonly ThreatSignal[]): 'High' | 'Moderate' | 'Baseline' {
  if (signals.length >= 2) {
    return 'High';
  }
  if (signals.length === 1) {
    return 'Moderate';
  }
  return 'Baseline';
}

function computeTacticBreakdown(
  signals: readonly ThreatSignal[],
): DeterministicThreatAssessment['tacticBreakdown'] {
  return ALL_TACTICS.map((tactic) => {
    const score = Math.min(
      MAX_RISK_SCORE,
      signals
        .filter((signal) => signal.tactic === tactic)
        .reduce((sum, signal) => sum + signal.weight * 2, 0),
    );
    return { tactic, score, active: score > 0 };
  });
}

/** Run pure deterministic scam forensics across text, sender metadata, and extracted links. */
export function assessThreatDeterministic(
  request: AnalyzeThreatRequest,
): DeterministicThreatAssessment {
  const urlFindings = collectUrlFindings(request);
  const combinedText = `${request.claimedSenderOrUrl}\n${request.content}`.trim();
  const signals: ThreatSignal[] = [];

  for (const strategy of SCAM_ANALYSIS_STRATEGIES) {
    const signal = strategy.evaluate({ request, combinedText, urlFindings });
    if (signal) {
      signals.push(signal);
    }
  }
  const totalWeight = signals.reduce((sum, item) => sum + item.weight, 0);
  const riskScore = Math.min(MAX_RISK_SCORE, totalWeight);

  return {
    detectedChannel: resolveChannel({
      requested: request.channel,
      signals,
      content: request.content,
      urlCount: urlFindings.length,
    }),
    riskScore,
    verdict: resolveVerdict(riskScore),
    confidenceLabel: resolveConfidence(signals),
    signals,
    urlFindings,
    tacticBreakdown: computeTacticBreakdown(signals),
  };
}
