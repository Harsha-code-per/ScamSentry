/**
 * Domain ports (interfaces) decoupling core business services from external AI and storage adapters.
 * Every external dependency has at least two implementations (live, fallback, cached, in-memory/file).
 * Collaborators: src/server/services/ai/*, src/server/services/repository/*, src/server/features/*
 * Governs: CODE_QUALITY.md › Ports and Adapters (Dependency Inversion)
 */
import type {
  AiExplanationPayload,
  AnalyzeThreatRequest,
  RiskVerdict,
  TelemetrySummary,
  ThreatChannel,
  ThreatSignal,
  UrlFinding,
} from '../../shared/types/contracts.js';

/** Input passed to any AI forensic explainer implementation. */
export interface ExplainerInput {
  readonly request: AnalyzeThreatRequest;
  readonly detectedChannel: ThreatChannel;
  readonly riskScore: number;
  readonly verdict: RiskVerdict;
  readonly signals: readonly ThreatSignal[];
  readonly urlFindings: readonly UrlFinding[];
}

/** Result returned by an AI forensic explainer implementation. */
export interface ExplainerResult {
  readonly payload: AiExplanationPayload;
  readonly source: 'gemini-ai' | 'deterministic-fallback';
  readonly modelUsed: string;
  readonly cacheHit: boolean;
}

/** Port for generating plain-language forensic scam explanations. */
export interface ThreatExplainerPort {
  explain(input: ExplainerInput): Promise<ExplainerResult>;
  isLiveConfigured(): boolean;
}

/** Port for storing anonymous aggregate scan counters without personal content. */
export interface TelemetryRepositoryPort {
  recordScan(verdict: RiskVerdict, channel: ThreatChannel): Promise<void>;
  getSummary(): Promise<TelemetrySummary>;
}

/** Clock abstraction for deterministic timestamps in tests and rate limiters. */
export type ClockFn = () => number;
