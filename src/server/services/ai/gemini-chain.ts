/**
 * Resilient Gemini model-chain orchestrator falling back gracefully to deterministic explanations.
 * Implements ThreatExplainerPort via Chain of Responsibility + Fallback patterns.
 * Collaborators: src/server/services/ai/gemini-provider.ts, fallback-provider.ts
 * Governs: EFFICIENCY.md › Model Chain, CODE_QUALITY.md › Graceful Degradation
 */
import type { Logger } from '../../lib/logger.js';
import type { ExplainerInput, ExplainerResult, ThreatExplainerPort } from '../../types/ports.js';

/** Tries ordered primary Gemini providers before delegating to the deterministic fallback. */
export class ResilientExplainerChain implements ThreatExplainerPort {
  private readonly primaries: readonly ThreatExplainerPort[];
  private readonly fallback: ThreatExplainerPort;
  private readonly logger: Logger;

  /** Build a resilient explainer chain over ordered live providers and a deterministic fallback. */
  public constructor(
    primaries: readonly ThreatExplainerPort[],
    fallback: ThreatExplainerPort,
    logger: Logger,
  ) {
    this.primaries = primaries;
    this.fallback = fallback;
    this.logger = logger;
  }

  /** Return true if at least one live Gemini provider is registered. */
  public isLiveConfigured(): boolean {
    return this.primaries.length > 0;
  }

  /** Attempt each live model in order and return the first valid response, or fallback safely. */
  public async explain(input: ExplainerInput): Promise<ExplainerResult> {
    for (const provider of this.primaries) {
      try {
        return await provider.explain(input);
      } catch (err) {
        this.logger.warn('ai_provider_failed', {
          detail: err instanceof Error ? err.message : 'unknown error',
        });
      }
    }
    return this.fallback.explain(input);
  }
}
