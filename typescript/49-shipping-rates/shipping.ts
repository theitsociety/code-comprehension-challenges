/** Shipping quotes shown at checkout: one price per parcel. */

import type { Cart } from './cart.ts';
import { bracketFor, FREE_SHIPPING_FROM_CENTS, FREE_SHIPPING_ZONES, type Zone, ZONE_MULTIPLIER } from './rates.ts';

export interface ParcelQuote {
  warehouse: string;
  weightKg: number;
  bracketKg: number;
  costCents: number;
}

export interface Quote {
  costCents: number;
  parcels: ParcelQuote[];
  free: boolean;
}

export function quote(cart: Cart, zone: Zone): Quote {
  if (FREE_SHIPPING_ZONES.has(zone) && cart.subtotalCents() >= FREE_SHIPPING_FROM_CENTS) {
    return { costCents: 0, parcels: [], free: true };
  }
  const parcels: ParcelQuote[] = [];
  for (const [warehouse, lines] of cart.parcels()) {
    const weightKg = lines.reduce((sum, { item, qty }) => sum + item.weightKg * qty, 0);
    const { limitKg, priceCents } = bracketFor(cart.weightKg());
    const costCents = Math.round(priceCents * ZONE_MULTIPLIER[zone]);
    parcels.push({ warehouse, weightKg, bracketKg: limitKg, costCents });
  }
  return { costCents: parcels.reduce((sum, p) => sum + p.costCents, 0), parcels, free: false };
}

export function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
