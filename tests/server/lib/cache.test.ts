import { describe, expect, it } from 'vitest';
import { LruTtlCache } from '../../../src/server/lib/cache.js';

describe('LruTtlCache', () => {
  it('evicts the oldest entry when capacity is exceeded and expires stale items', () => {
    let clock = 1000;
    const cache = new LruTtlCache<string>(2, 500, () => clock);

    cache.set('a', 'first');
    cache.set('b', 'second');
    expect(cache.get('a')).toBe('first');

    cache.set('c', 'third');
    expect(cache.size()).toBe(2);
    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('a')).toBe('first');

    cache.set('a', 'updated');
    expect(cache.get('a')).toBe('updated');

    clock = 1600;
    expect(cache.get('a')).toBeUndefined();
  });
});
