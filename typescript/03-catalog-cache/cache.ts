/** A small LRU cache with a time-to-live. */

interface Entry {
  expiresAt: number;
  value: unknown;
}

export class LRUCache {
  private maxEntries: number;
  private ttlSeconds: number;
  private clock: () => number;
  private data = new Map<string, Entry>(); // a Map keeps insertion order: least recently used first
  hits = 0;
  misses = 0;

  constructor(maxEntries: number, ttlSeconds: number, clock: () => number) {
    this.maxEntries = maxEntries;
    this.ttlSeconds = ttlSeconds;
    this.clock = clock;
  }

  get<T>(key: string): T | undefined {
    const entry = this.data.get(key);
    if (!entry) {
      this.misses += 1;
      return undefined;
    }
    if (this.clock() >= entry.expiresAt) {
      this.data.delete(key);
      this.misses += 1;
      return undefined;
    }
    this.moveToEnd(key, entry); // most recently used goes last
    this.hits += 1;
    return entry.value as T;
  }

  put(key: string, value: unknown): void {
    this.moveToEnd(key, { expiresAt: this.clock() + this.ttlSeconds, value });
    if (this.data.size > this.maxEntries) {
      const [oldest] = this.data.keys();
      this.data.delete(oldest); // evict the least recently used
    }
  }

  invalidate(key: string): void {
    this.data.delete(key);
  }

  private moveToEnd(key: string, entry: Entry): void {
    this.data.delete(key);
    this.data.set(key, entry);
  }
}
