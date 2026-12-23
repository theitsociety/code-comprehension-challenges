/** Dinner for four. Mia paid with her card; everyone else pays her back. */

import { Bill, sum, type Dish } from './bill.ts';
import { money, settleUp } from './settle.ts';
import { personTotals } from './split.ts';

const TAX_RATE = 0.0875;
const TIP_RATE = 0.18;

const DISHES: Dish[] = [
  { name: 'Mezze platter', price: 18.5, sharedBy: ['Mia', 'Noah', 'Ola', 'Raj'] },
  { name: 'Lamb stew', price: 24.0, sharedBy: ['Mia'] },
  { name: 'Falafel wrap', price: 14.75, sharedBy: ['Noah'] },
  { name: 'Grilled fish', price: 26.5, sharedBy: ['Ola', 'Raj'] },
  { name: 'Baklava', price: 9.25, sharedBy: ['Noah', 'Ola', 'Raj'] },
  { name: 'Mint tea pot', price: 7.0, sharedBy: ['Mia', 'Noah', 'Ola'] },
];

function main(): void {
  const bill = new Bill(DISHES, TAX_RATE, TIP_RATE, 'Mia');

  console.log(`Food      ${money(bill.subtotal()).padStart(9)}`);
  console.log(`Tax       ${money(bill.tax()).padStart(9)}`);
  console.log(`Tip       ${money(bill.tip()).padStart(9)}`);
  console.log(`Total     ${money(bill.total()).padStart(9)}   (charged to ${bill.paidBy}'s card)`);

  console.log('\nShares:');
  const totals = personTotals(bill);
  for (const [person, amount] of totals) {
    console.log(`  ${person.padEnd(5)} ${money(amount).padStart(8)}`);
  }
  console.log(`  ${'(sum)'.padEnd(5)} ${money(sum(totals.values())).padStart(8)}`);

  console.log('\nSettle up:');
  let paidBack = 0;
  for (const transfer of settleUp(bill)) {
    paidBack += transfer.amount;
    console.log(`  ${transfer.sender} pays ${transfer.receiver} ${money(transfer.amount)}`);
  }

  const own = totals.get(bill.paidBy) ?? 0;
  console.log(
    `\n${bill.paidBy} paid ${money(bill.total())}, gets back ${money(paidBack)}, ` +
      `so her dinner cost her ${money(bill.total() - paidBack)}; her share is ${money(own)}`,
  );
}

main();
