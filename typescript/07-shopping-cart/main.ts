/** Two customers check out on the same afternoon. */

import { Cart } from './cart.ts';
import { money } from './catalog.ts';
import { checkout } from './checkout.ts';

function printLine(label: string, amount: string): void {
  console.log(`  ${label.padEnd(18)} ${amount.padStart(9)}`);
}

function printReceipt(customer: string, cart: Cart): void {
  const receipt = checkout(cart);
  console.log(`\n${customer}`);
  for (const { product, qty } of cart.lines()) {
    printLine(`${qty} x ${product.name}`, money(product.priceCents * qty));
  }
  printLine('Subtotal', money(receipt.subtotalCents));
  if (receipt.discountCents > 0) {
    printLine(`Coupon ${cart.coupon}`, `-${money(receipt.discountCents)}`);
  }
  printLine('Shipping', money(receipt.shippingCents));
  printLine('Total', money(receipt.totalCents));
}

function main(): void {
  console.log('Free shipping on orders of $50 or more!');

  const priya = new Cart();
  priya.add('TEE-M', 2);
  priya.add('MUG-01');
  priya.add('NB-A5', 3);
  priya.setQuantity('NB-A5', 2);
  priya.coupon = 'spring10';
  printReceipt('Priya', priya);

  const tom = new Cart();
  tom.add('BAG-01');
  tom.add('NB-A5');
  printReceipt('Tom', tom);
}

main();
