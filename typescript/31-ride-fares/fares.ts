/** Fare calculation. All amounts are in cents. */

import { promoDiscount, type Promo } from './promos.ts';

export interface FareRules {
  readonly base: number;
  readonly perKm: number;
  readonly perMinute: number;
  readonly minimum: number;
}

export const CITY: FareRules = { base: 250, perKm: 120, perMinute: 30, minimum: 800 };

export interface FareLine {
  label: string;
  cents: number;
}

export interface Fare {
  lines: FareLine[]; // the breakdown shown to the rider
  subtotal: number; // after surge and minimum fare, before the promo
  promoCode: string | null;
  discount: number;
  total: number;
}

export function quote(rules: FareRules, km: number, minutes: number, surge = 1, promo: Promo | null = null): Fare {
  const lines: FareLine[] = [
    { label: 'Base fare', cents: rules.base },
    { label: `Distance ${km.toFixed(1)} km`, cents: Math.round(km * rules.perKm) },
    { label: `Time ${minutes.toFixed(0)} min`, cents: Math.round(minutes * rules.perMinute) },
  ];
  let amount = lines.reduce((sum, line) => sum + line.cents, 0);
  if (surge > 1) {
    const extra = Math.round(amount * (surge - 1));
    lines.push({ label: `Surge x${surge}`, cents: extra });
    amount += extra;
  }
  if (amount < rules.minimum) {
    lines.push({ label: 'Minimum fare top-up', cents: rules.minimum - amount });
    amount = rules.minimum;
  }
  const discount = promo ? promoDiscount(promo, amount) : 0;
  return { lines, subtotal: amount, promoCode: promo?.code ?? null, discount, total: amount - discount };
}
