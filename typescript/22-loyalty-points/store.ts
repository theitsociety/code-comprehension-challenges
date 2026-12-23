/** The till: purchases earn points, rewards cost points. */

import type { PointsLedger } from './ledger.ts';
import type { Tier } from './tiers.ts';

const REWARDS = { coffee: 150, 'tote bag': 600, '$10 voucher': 1000 } as const;

export type Reward = keyof typeof REWARDS;

export interface Receipt {
  member: string;
  amountCents: number;
  tier: Tier;
  points: number;
}

export class Store {
  private readonly ledger: PointsLedger;

  constructor(ledger: PointsLedger) {
    this.ledger = ledger;
  }

  /** Every whole dollar earns points at the member's tier rate. */
  purchase(member: string, amountCents: number, on: string): Receipt {
    const tier = this.ledger.tier(member);
    const points = Math.floor(Math.floor(amountCents / 100) * tier.multiplier);
    const credited = this.ledger.earn(member, points, on);
    return { member, amountCents, tier, points: credited };
  }

  redeemReward(member: string, reward: Reward, on: string): number {
    const cost = REWARDS[reward];
    this.ledger.redeem(member, cost, on);
    return cost;
  }
}
