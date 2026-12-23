/** The carrier's rate card and the store's free-shipping rule. */

export interface Bracket {
  limitKg: number; // heaviest parcel in this bracket
  priceCents: number;
}

// Lightest first.
const WEIGHT_BRACKETS: Bracket[] = [
  { limitKg: 0.5, priceCents: 499 },
  { limitKg: 2, priceCents: 799 },
  { limitKg: 5, priceCents: 1299 },
  { limitKg: 20, priceCents: 2499 },
];

export const ZONE_MULTIPLIER = { local: 1.0, national: 1.6, international: 3.0 };
export type Zone = keyof typeof ZONE_MULTIPLIER;

export const FREE_SHIPPING_ZONES = new Set<Zone>(['local', 'national']);
export const FREE_SHIPPING_FROM_CENTS = 5000;

export class TooHeavy extends Error {}

export function bracketFor(weightKg: number): Bracket {
  const bracket = WEIGHT_BRACKETS.find(({ limitKg }) => weightKg <= limitKg);
  if (!bracket) {
    throw new TooHeavy(`${weightKg.toFixed(1)} kg is over the ${WEIGHT_BRACKETS.at(-1)?.limitKg} kg limit`);
  }
  return bracket;
}
