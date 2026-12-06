/**
 * Strategy contract for deterministic scam signal detection across messages, emails, offers, and links.
 * Collaborators: src/server/features/scam-analysis/strategies/registry.ts
 * Governs: CODE_QUALITY.md › Strategy Registry Pattern
 */
import type {
  AnalyzeThreatRequest,
  ThreatSignal,
  UrlFinding,
} from '../../../../shared/types/contracts.js';

/** Context evaluated by each scam-detection strategy. */
export interface ScamStrategyContext {
  readonly request: AnalyzeThreatRequest;
  readonly combinedText: string;
  readonly urlFindings: readonly UrlFinding[];
}

/** Strategy interface implemented by each deterministic scam detector. */
export interface ScamStrategy {
  readonly id: string;
  evaluate(ctx: ScamStrategyContext): ThreatSignal | null;
}
