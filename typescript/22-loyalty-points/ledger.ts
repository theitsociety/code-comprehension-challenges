/** The points ledger. Every earning is a lot that expires a year later; redeeming uses the oldest points first. */

import { type Tier, tierFor } from './tiers.ts';

const EXPIRY_DAYS = 365;

export class NotEnoughPoints extends Error {}

/** Dates are ISO strings ('2026-01-31'), so comparing them as text compares them in time. */
export interface Lot {
  readonly earnedOn: string;
  readonly points: number;
  remaining: number;
}

function expiresOn(lot: Lot): string {
  const date = new Date(lot.earnedOn);
  date.setUTCDate(date.getUTCDate() + EXPIRY_DAYS);
  return date.toISOString().slice(0, 10);
}

function usableOn(lot: Lot, day: string): boolean {
  return lot.remaining > 0 && day < expiresOn(lot);
}

export class PointsLedger {
  private readonly lots = new Map<string, Lot[]>(); // key: member

  private lotsOf(member: string): Lot[] {
    return this.lots.get(member) ?? [];
  }

  lifetime(member: string): number {
    return this.lotsOf(member).reduce((sum, lot) => sum + lot.points, 0);
  }

  tier(member: string): Tier {
    return tierFor(this.lifetime(member));
  }

  /** Credits points at the member's tier rate. Returns the points credited. */
  earn(member: string, points: number, on: string): number {
    const credited = Math.floor(points * this.tier(member).multiplier);
    this.lots.set(member, [...this.lotsOf(member), { earnedOn: on, points: credited, remaining: credited }]);
    return credited;
  }

  balance(member: string, on: string): number {
    return this.lotsOf(member)
      .filter((lot) => usableOn(lot, on))
      .reduce((sum, lot) => sum + lot.remaining, 0);
  }

  redeem(member: string, points: number, on: string): void {
    const balance = this.balance(member, on);
    if (points > balance) {
      throw new NotEnoughPoints(`${member} has ${balance} points, needs ${points}`);
    }
    const oldestFirst = this.lotsOf(member)
      .filter((lot) => usableOn(lot, on))
      .sort((a, b) => Date.parse(a.earnedOn) - Date.parse(b.earnedOn));
    let left = points;
    for (const lot of oldestFirst) {
      const used = Math.min(lot.remaining, left);
      lot.remaining -= used;
      left -= used;
    }
  }
}
