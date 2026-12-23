/** The weekly payout run. */

import { commissionCents, type Seller } from './commission.ts';
import type { Ledger } from './ledger.ts';

export interface Payout {
  seller: Seller;
  week: number;
  amountCents: number;
  entries: number;
}

export interface PayoutRun {
  payouts: Payout[];
  carriedOver: Seller[];
}

/**
 * Pays every seller with a positive balance. A negative balance (more refunds than sales)
 * is carried over to next week instead of being paid.
 */
export function runWeekly(ledger: Ledger, sellers: Seller[], week: number): PayoutRun {
  const payouts: Payout[] = [];
  const carriedOver: Seller[] = [];
  for (const seller of sellers) {
    const entries = ledger.unpaid(seller.id, week);
    if (entries.length === 0) {
      continue;
    }
    const gross = entries.reduce((sum, e) => sum + e.amountCents, 0);
    const amountCents = gross - commissionCents(gross, seller.category);
    if (amountCents <= 0) {
      carriedOver.push(seller);
      continue;
    }
    ledger.markPaid(entries);
    payouts.push({ seller, week, amountCents, entries: entries.length });
  }
  return { payouts, carriedOver };
}
