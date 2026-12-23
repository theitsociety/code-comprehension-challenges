/** Two weeks on the marketplace: sales, one refund, and the Friday payout runs. */

import type { Seller } from './commission.ts';
import { Ledger } from './ledger.ts';
import { runWeekly } from './payouts.ts';

const BEA: Seller = { id: 'S1', name: "Bea's Books", category: 'books' };
const VOLT: Seller = { id: 'S2', name: 'Volt Gadgets', category: 'electronics' };
const SELLERS = [BEA, VOLT];

function money(cents: number): string {
  const amount = (Math.abs(cents) / 100).toLocaleString('en-US', { minimumFractionDigits: 2 });
  return `${cents < 0 ? '-' : ''}$${amount}`;
}

function friday(ledger: Ledger, week: number): void {
  console.log(`\n=== Week ${week} ledger ===`);
  for (const e of ledger.entries.filter((entry) => entry.week === week)) {
    const amounts = `price ${money(e.priceCents).padStart(9)}  seller's share ${money(e.amountCents).padStart(9)}`;
    console.log(`  ${e.orderId}  ${e.sellerId}  ${e.kind.padEnd(6)}  ${amounts}`);
  }
  const { payouts, carriedOver } = runWeekly(ledger, SELLERS, week);
  for (const p of payouts) {
    const items = `${p.entries} item${p.entries === 1 ? '' : 's'}`;
    console.log(`  PAYOUT  ${p.seller.name.padEnd(13)} ${money(p.amountCents).padStart(9)}  (${items})`);
  }
  for (const seller of carriedOver) {
    console.log(`  CARRIED ${seller.name.padEnd(13)} balance is negative, nothing paid this week`);
  }
}

function main(): void {
  const ledger = new Ledger();

  ledger.recordSale(BEA, 'O-1001', 2500, 1);
  ledger.recordSale(VOLT, 'O-1002', 12000, 1);
  ledger.recordSale(BEA, 'O-1003', 1800, 1);
  friday(ledger, 1);

  ledger.recordSale(BEA, 'O-1004', 4000, 2);
  ledger.recordRefund('O-1002', 2); // the headphones came back
  ledger.recordSale(VOLT, 'O-1005', 3000, 2);
  friday(ledger, 2);
}

main();
