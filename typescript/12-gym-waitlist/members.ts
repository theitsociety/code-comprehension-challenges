/** Gym members and their membership tier. */

export type Tier = 'premium' | 'standard';

// Lower number = served first on a waitlist.
const TIER_PRIORITY: Record<Tier, number> = { premium: 0, standard: 1 };

export class Member {
  readonly name: string;
  readonly tier: Tier;

  constructor(name: string, tier: Tier = 'standard') {
    this.name = name;
    this.tier = tier;
  }

  get priority(): number {
    return TIER_PRIORITY[this.tier];
  }
}
