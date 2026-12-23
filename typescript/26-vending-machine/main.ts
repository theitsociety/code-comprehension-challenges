/** A lunchtime queue at the office vending machine. */

import { CannotMakeChange, money } from './coins.ts';
import { NotEnoughMoney, type Slot, SoldOut, VendingMachine } from './machine.ts';

const QUEUE: [customer: string, code: string, inserted: number[]][] = [
  ['Ana', 'A1', [200]],
  ['Ben', 'B1', [100, 100]],
  ['Cem', 'B1', [200]],
  ['Dee', 'A2', [100, 25]],
  ['Eli', 'B2', [100]],
  ['Fay', 'A1', [100, 25]],
];

function main(): void {
  const slots = new Map<string, Slot>([
    ['A1', { product: 'cola', price: 150, count: 5 }],
    ['A2', { product: 'water', price: 125, count: 3 }],
    ['B1', { product: 'chips', price: 175, count: 1 }],
    ['B2', { product: 'cookies', price: 95, count: 4 }],
  ]);
  const machine = new VendingMachine(slots, new Map([[100, 2], [25, 4], [10, 5], [5, 2]]));

  for (const [customer, code, inserted] of QUEUE) {
    const label = `${customer.padEnd(4)} ${code}:`;
    try {
      const change = machine.buy(code, inserted);
      console.log(`${label} got ${slots.get(code)?.product}, change ${change.map(money).join(' + ') || 'none'}`);
    } catch (error) {
      const refused =
        error instanceof SoldOut || error instanceof NotEnoughMoney || error instanceof CannotMakeChange;
      if (!refused) throw error;
      console.log(`${label} refused (${error.message}), coins returned`);
    }
  }

  console.log('\nstock:');
  for (const [code, slot] of machine.slots) {
    console.log(`  ${code} ${slot.product.padEnd(8)} ${slot.count} left at ${money(slot.price)}`);
  }
  console.log(`\ntakings: ${money(machine.takings)}, cash box holds ${money(machine.cashTotal())}`);
}

main();
