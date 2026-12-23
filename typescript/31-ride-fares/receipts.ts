/** The receipt the rider gets after a ride. */

import type { Fare } from './fares.ts';

export interface Receipt {
  rideId: string;
  rider: string;
  fare: Fare;
  discount: number;
  charged: number;
}

export function money(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  return `${sign}$${(Math.abs(cents) / 100).toFixed(2)}`;
}

export function renderReceipt({ rideId, rider, fare, discount, charged }: Receipt): string {
  const row = (label: string, cents: number) => `  ${label.padEnd(24)} ${money(cents).padStart(8)}`;
  const out = [`Receipt ${rideId} (${rider})`];
  for (const { label, cents } of fare.lines) {
    out.push(row(label, cents));
  }
  out.push(row('Subtotal', fare.subtotal));
  if (discount > 0) {
    out.push(row(`Promo ${fare.promoCode}`, -discount));
  }
  out.push(row('Charged', charged));
  return out.join('\n');
}
