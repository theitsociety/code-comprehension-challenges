/** Daily limits on outgoing transfers, per account. A new day starts at midnight. */

import { money } from './accounts.ts';

export class LimitExceeded extends Error {}

export class DailyLimits {
  private readonly defaultCents: number;
  private readonly overrides: ReadonlyMap<string, number>; // account id -> its own limit
  private readonly sent = new Map<string, number>(); // key: account id and day

  constructor(defaultCents: number, overrides: ReadonlyMap<string, number> = new Map()) {
    this.defaultCents = defaultCents;
    this.overrides = overrides;
  }

  limit(accountId: string): number {
    return this.overrides.get(accountId) ?? this.defaultCents;
  }

  remaining(accountId: string, day: string): number {
    return this.limit(accountId) - (this.sent.get(`${accountId} ${day}`) ?? 0);
  }

  check(accountId: string, cents: number, day: string): void {
    const remaining = this.remaining(accountId, day);
    if (cents > remaining) {
      throw new LimitExceeded(`${accountId} can send ${money(remaining)} more on ${day}, not ${money(cents)}`);
    }
  }

  record(accountId: string, cents: number, day: string): void {
    const key = `${accountId} ${day}`;
    this.sent.set(key, (this.sent.get(key) ?? 0) + cents);
  }
}
