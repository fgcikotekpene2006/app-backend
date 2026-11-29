/**
 * A tiny cache abstraction so call sites don't care whether the backing
 * store is in-process memory or a network cache. Today this is plain
 * Node.js — an in-memory Map with TTL expiry — since there's only ever
 * one instance of this API running and nothing needs cache coherence
 * across processes yet.
 *
 * The planned next step, once that's no longer true (multiple API
 * instances, or a cache that should survive a restart), is Upstash Redis:
 * write a `RedisCacheStore` backed by `@upstash/redis` that implements
 * the same `CacheStore` interface, and swap the `cache` singleton below
 * — no call site needs to change.
 */
export interface CacheStore {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  delete(key: string): Promise<void>;
  /** Deletes every currently-stored key starting with `prefix`. */
  deleteByPrefix(prefix: string): Promise<void>;
}

interface Entry {
  value: unknown;
  expiresAt: number;
}

export class InMemoryCacheStore implements CacheStore {
  private readonly store = new Map<string, Entry>();

  async get<T>(key: string): Promise<T | undefined> {
    const entry = this.store.get(key);
    if (!entry) {
      return undefined;
    }
    if (entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value as T;
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    this.store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  async deleteByPrefix(prefix: string): Promise<void> {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }

  /** Test-only escape hatch — not part of the CacheStore interface. */
  clear(): void {
    this.store.clear();
  }
}

export const cache: CacheStore = new InMemoryCacheStore();

/** Reads `key` from the cache, computing and storing it on a miss. */
export async function cached<T>(
  key: string,
  ttlSeconds: number,
  compute: () => Promise<T>,
): Promise<T> {
  const existing = await cache.get<T>(key);
  if (existing !== undefined) {
    return existing;
  }
  const value = await compute();
  await cache.set(key, value, ttlSeconds);
  return value;
}
