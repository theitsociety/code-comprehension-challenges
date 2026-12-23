/** Membership tiers. A member's tier depends on all the points they ever earned, not on their balance. */

export interface Tier {
  readonly name: string;
  readonly threshold: number; // lifetime points needed
  readonly multiplier: number; // points per whole dollar spent
}

const BRONZE: Tier = { name: 'Bronze', threshold: 0, multiplier: 1 };

// highest threshold first
const TIERS: readonly Tier[] = [
  { name: 'Gold', threshold: 5000, multiplier: 1.5 },
  { name: 'Silver', threshold: 1000, multiplier: 1.25 },
  BRONZE,
];

export function tierFor(lifetimePoints: number): Tier {
  return TIERS.find((tier) => lifetimePoints >= tier.threshold) ?? BRONZE;
}
