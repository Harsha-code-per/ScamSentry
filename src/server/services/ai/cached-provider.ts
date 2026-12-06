/**
 * Caching decorator over ThreatExplainerPort keyed by a SHA-256 digest of the request and verdict.
 * Avoids caching fallback answers when live AI is configured so transient outages recover cleanly.
 * Collaborators: src/server/lib/cache.ts, src/server/types/ports.ts
 * Governs: EFFICIENCY.md › AI Request Deduplication
 */
import { createHash } from 'node:crypto';
import { AI_CACHE_MAX_ENTRIES, AI_CACHE_TTL_MS } from '../../config/limits.js';
import { LruTtlCache } from '../../lib/cache.js';
import type { ExplainerInput, ExplainerResult, ThreatExplainerPort } from '../../types/ports.js';

function computeRequestDigest(input: ExplainerInput): string {
  const canonical = JSON.stringify({
    content: input.request.content,
    sender: input.request.claimedSenderOrUrl,
    channel: input.detectedChannel,
    audience: input.request.audience,
    exposure: input.request.exposure,
    locale: input.request.locale,
    riskScore: input.riskScore,
  });
  return createHash('sha256').update(canonical).digest('hex');
}

/** Decorator caching valid AI explanations per unique request hash. */
export class CachedExplainerProvider implements ThreatExplainerPort {
  private readonly inner: ThreatExplainerPort;
  private readonly cache: LruTtlCache<ExplainerResult>;

  /** Wrap an inner ThreatExplainerPort with a bounded LRU+TTL cache. */
  public constructor(
    inner: ThreatExplainerPort,
    cache = new LruTtlCache<ExplainerResult>(AI_CACHE_MAX_ENTRIES, AI_CACHE_TTL_MS),
  ) {
    this.inner = inner;
    this.cache = cache;
  }

  /** Delegate live-configuration status to the wrapped explainer. */
  public isLiveConfigured(): boolean {
    return this.inner.isLiveConfigured();
  }

  /** Return cached explanation when present, otherwise compute and conditionally cache. */
  public async explain(input: ExplainerInput): Promise<ExplainerResult> {
    const digest = computeRequestDigest(input);
    const cached = this.cache.get(digest);
    if (cached) {
      return { ...cached, cacheHit: true };
    }
    const fresh = await this.inner.explain(input);
    const shouldCache = !this.inner.isLiveConfigured() || fresh.source === 'gemini-ai';
    if (shouldCache) {
      this.cache.set(digest, fresh);
    }
    return fresh;
  }
}
