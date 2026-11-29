import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { cached, InMemoryCacheStore } from './cache.js';

describe('InMemoryCacheStore', () => {
  let store: InMemoryCacheStore;

  beforeEach(() => {
    store = new InMemoryCacheStore();
  });

  it('returns undefined on a miss', async () => {
    expect(await store.get('nope')).toBeUndefined();
  });

  it('round-trips a value within its TTL', async () => {
    await store.set('key', { a: 1 }, 60);
    expect(await store.get('key')).toEqual({ a: 1 });
  });

  it('expires a value once its TTL has elapsed', async () => {
    vi.useFakeTimers();
    try {
      await store.set('key', 'value', 1);
      vi.advanceTimersByTime(999);
      expect(await store.get('key')).toBe('value');
      vi.advanceTimersByTime(2);
      expect(await store.get('key')).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it('delete removes a single key', async () => {
    await store.set('a', 1, 60);
    await store.set('b', 2, 60);
    await store.delete('a');
    expect(await store.get('a')).toBeUndefined();
    expect(await store.get('b')).toBe(2);
  });

  it('deleteByPrefix removes only matching keys', async () => {
    await store.set('members:list:1', 'x', 60);
    await store.set('members:list:2', 'y', 60);
    await store.set('members:detail:1', 'z', 60);

    await store.deleteByPrefix('members:list:');

    expect(await store.get('members:list:1')).toBeUndefined();
    expect(await store.get('members:list:2')).toBeUndefined();
    expect(await store.get('members:detail:1')).toBe('z');
  });
});

describe('cached()', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('computes once and reuses the cached value on subsequent calls', async () => {
    const compute = vi.fn().mockResolvedValue('expensive result');

    const first = await cached('shared-test-key', 60, compute);
    const second = await cached('shared-test-key', 60, compute);

    expect(first).toBe('expensive result');
    expect(second).toBe('expensive result');
    expect(compute).toHaveBeenCalledTimes(1);
  });

  it('recomputes after the TTL elapses', async () => {
    vi.useFakeTimers();
    const compute = vi.fn().mockResolvedValueOnce('first').mockResolvedValueOnce('second');

    const first = await cached('ttl-test-key', 1, compute);
    vi.advanceTimersByTime(1500);
    const second = await cached('ttl-test-key', 1, compute);

    expect(first).toBe('first');
    expect(second).toBe('second');
    expect(compute).toHaveBeenCalledTimes(2);
  });
});
