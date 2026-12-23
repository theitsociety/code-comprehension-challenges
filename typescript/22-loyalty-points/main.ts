/** January 2026 at the coffee shop: two members moved over from the old paper cards, one new member. */

import { PointsLedger } from './ledger.ts';
import { Store } from './store.ts';

const PURCHASES: [member: string, cents: number, day: string][] = [
  ['Lea', 80_40, '2026-01-10'],
  ['Omar', 200_00, '2026-01-12'],
  ['Sofia', 120_00, '2026-01-12'],
];

function main(): void {
  const ledger = new PointsLedger();
  // Balances carried over from the old card system, at face value.
  ledger.earn('Omar', 5200, '2025-02-01');
  ledger.earn('Sofia', 1100, '2025-06-01');
  const store = new Store(ledger);

  console.log('purchases:');
  for (const [member, cents, day] of PURCHASES) {
    const { tier, points } = store.purchase(member, cents, day);
    const price = `$${(cents / 100).toFixed(2)}`;
    const rate = Number.isInteger(tier.multiplier) ? tier.multiplier.toFixed(1) : tier.multiplier;
    console.log(
      `  ${day}  ${member.padEnd(6)} ${price.padStart(8)}  ${tier.name.padEnd(6)} (${rate} pts/$)  +${points} pts`,
    );
  }

  const cost = store.redeemReward('Omar', '$10 voucher', '2026-01-15');
  console.log(`\n2026-01-15  Omar redeems a $10 voucher: -${cost} pts`);

  for (const day of ['2026-01-31', '2026-02-15']) {
    console.log(`\nbalances on ${day}:`);
    for (const member of ['Lea', 'Omar', 'Sofia']) {
      const balance = String(ledger.balance(member, day)).padStart(5);
      const lifetime = `lifetime ${ledger.lifetime(member)}, ${ledger.tier(member).name}`;
      console.log(`  ${member.padEnd(6)} ${balance} pts  (${lifetime})`);
    }
  }
}

main();
