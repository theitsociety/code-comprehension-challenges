/** Promo codes: a percentage off the fare, up to a cap. */

export interface Promo {
  readonly code: string;
  readonly percentOff: number;
  readonly maxOff: number; // cents
}

const PROMOS = new Map<string, Promo>([
  ['WELCOME20', { code: 'WELCOME20', percentOff: 20, maxOff: 500 }],
  ['NIGHTOWL', { code: 'NIGHTOWL', percentOff: 10, maxOff: 300 }],
]);

export function findPromo(code: string | null): Promo | null {
  if (!code) {
    return null;
  }
  return PROMOS.get(code.trim().toUpperCase()) ?? null;
}

export function promoDiscount(promo: Promo, amount: number): number {
  return Math.min(Math.round((amount * promo.percentOff) / 100), promo.maxOff);
}
