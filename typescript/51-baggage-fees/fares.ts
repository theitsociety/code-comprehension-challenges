/** What each fare class includes, and what the airline charges on top (in dollars). */

export type FareClass = 'basic' | 'standard' | 'flex' | 'business';

export interface Allowance {
  readonly freeBags: number;
  readonly maxKg: number; // per bag
}

export const ALLOWANCES: Record<FareClass, Allowance> = {
  basic: { freeBags: 0, maxKg: 23 },
  standard: { freeBags: 1, maxKg: 23 },
  flex: { freeBags: 2, maxKg: 23 },
  business: { freeBags: 2, maxKg: 32 },
};

export const EXTRA_BAG_FEES = [45, 70]; // first extra bag, then every further extra bag
export const OVERWEIGHT_FEE = 60; // a bag over the fare's limit, up to the hard limit
export const HARD_LIMIT_KG = 32; // heavier bags must go as cargo
