/** The fee for one checked bag. */

import { type Allowance, EXTRA_BAG_FEES, HARD_LIMIT_KG, OVERWEIGHT_FEE } from './fares.ts';

export class BagRejected extends Error {}

export interface BagFee {
  fee: number;
  reasons: string[];
}

/** `bagNumber` counts this passenger's checked bags, starting at 1. */
export function bagFee(allowance: Allowance, bagNumber: number, weightKg: number): BagFee {
  if (weightKg > HARD_LIMIT_KG) {
    throw new BagRejected(`${weightKg.toFixed(1)} kg is over the ${HARD_LIMIT_KG} kg limit`);
  }
  let fee = 0;
  const reasons: string[] = [];
  const extra = bagNumber - allowance.freeBags;
  if (extra > 0) {
    fee += EXTRA_BAG_FEES[Math.min(extra, EXTRA_BAG_FEES.length) - 1];
    reasons.push('extra bag');
  }
  if (weightKg > allowance.maxKg) {
    fee += OVERWEIGHT_FEE;
    reasons.push('overweight');
  }
  return { fee, reasons };
}
