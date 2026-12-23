/** Counts allowed and rejected requests per API key. */

export interface KeyStats {
  key: string;
  allowed: number;
  rejected: number;
}

export class Stats {
  private byKey = new Map<string, KeyStats>();

  record(apiKey: string, allowed: boolean): void {
    const stats = this.byKey.get(apiKey) ?? { key: apiKey, allowed: 0, rejected: 0 };
    if (allowed) {
      stats.allowed += 1;
    } else {
      stats.rejected += 1;
    }
    this.byKey.set(apiKey, stats);
  }

  /** One row per key, in alphabetical order. */
  summary(): KeyStats[] {
    return [...this.byKey.values()].sort((a, b) => (a.key < b.key ? -1 : 1));
  }
}
