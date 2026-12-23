/** Everything a seller is owed or owes, one entry per sale or refund. */

import { commissionCents, type Seller } from './commission.ts';

export interface Entry {
  sellerId: string;
  orderId: string;
  kind: 'sale' | 'refund';
  priceCents: number; // what the customer paid (or got back)
  amountCents: number; // the seller's share: the price minus our commission
  week: number;
  paid: boolean;
}

export class Ledger {
  readonly entries: Entry[] = [];

  recordSale(seller: Seller, orderId: string, priceCents: number, week: number): Entry {
    const amountCents = priceCents - commissionCents(priceCents, seller.category);
    const entry: Entry = { sellerId: seller.id, orderId, kind: 'sale', priceCents, amountCents, week, paid: false };
    this.entries.push(entry);
    return entry;
  }

  /** The customer got their money back; we return our commission and take the seller's share back. */
  recordRefund(orderId: string, week: number): Entry {
    const sale = this.entries.find((e) => e.orderId === orderId && e.kind === 'sale');
    if (!sale) {
      throw new Error(`no sale for order ${orderId}`);
    }
    const entry: Entry = {
      ...sale,
      kind: 'refund',
      priceCents: -sale.priceCents,
      amountCents: -sale.amountCents,
      week,
      paid: false,
    };
    this.entries.push(entry);
    return entry;
  }

  unpaid(sellerId: string, upToWeek: number): Entry[] {
    return this.entries.filter((e) => e.sellerId === sellerId && !e.paid && e.week <= upToWeek);
  }

  markPaid(entries: Entry[]): void {
    for (const entry of entries) {
      entry.paid = true;
    }
  }
}
