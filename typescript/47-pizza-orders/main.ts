/** Friday evening at the till: two orders, two receipts. */

import { Order, Pizza } from './order.ts';
import { dollars, receipt } from './pricing.ts';

function printReceipt(order: Order): void {
  const { lines, total } = receipt(order);
  console.log(`\nReceipt for ${order.customer}`);
  for (const { text, cents } of lines) {
    console.log(`  ${text.padEnd(48)} ${dollars(cents).padStart(8)}`);
  }
  console.log(`  ${'TOTAL'.padEnd(48)} ${dollars(total).padStart(8)}`);
}

function main(): void {
  // Sam: two large pizzas and drinks.
  const sam = new Order('Sam');
  const first = sam.addPizza(new Pizza('large'));
  first.add('pepperoni');
  first.add('mushrooms');
  sam.addPizza(new Pizza('large', ['peppers', 'onions', 'olives']));
  sam.drinks = 2;
  printReceipt(sam);

  // Kim: pizzas for a kids' party.
  const kim = new Order('Kim');
  kim.addPizza(new Pizza('large', ['pepperoni']));
  kim.addPizza(new Pizza('medium'));
  kim.addPizza(new Pizza('medium', ['pineapple', 'onions']));
  kim.addPizza(new Pizza('small', ['olives', 'peppers']));
  printReceipt(kim);
}

main();
