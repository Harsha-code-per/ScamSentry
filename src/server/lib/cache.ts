/**
 * Generic bounded LRU cache with TTL expiry used to deduplicate identical AI analysis calls.
 * Built around Map insertion order so eviction is O(1) without external dependencies.
 * Collaborators: src/server/services/ai/cached-provider.ts
 * Governs: EFFICIENCY.md › AI Request Deduplication
 */
import type { ClockFn } from '../types/ports.js';

interface CacheEntry<V> {
  readonly value: V;
  readonly expiresAt: number;
}

/** Bounded LRU+TTL cache keyed by string hashes. */
export class LruTtlCache<V> {
  private readonly store = new Map<string, CacheEntry<V>>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;
  private readonly now: ClockFn;

  /** Create an LRU cache with bounded capacity and entry lifetime. */
  public constructor(maxEntries: number, ttlMs: number, now: ClockFn = () => Date.now()) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
    this.now = now;
  }

  /** Retrieve a fresh value and promote it as most-recently-used, or undefined when missing/expired. */
  public get(key: string): V | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      return undefined;
    }
    if (this.now() >= entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  /** Store a value under key and evict the oldest entry when capacity is reached. */
  public set(key: string, value: V): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, {
      value,
      expiresAt: this.now() + this.ttlMs,
    });
  }

  /** Return current number of cached entries (for diagnostics and tests). */
  public size(): number {
    return this.store.size;
  }
}
