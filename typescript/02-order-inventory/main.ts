/** A day at a small online shop. Support tools call cancel() when a customer asks. */

import * as audit from './audit.ts';
import { Inventory, OutOfStock } from './inventory.ts';
import { type Order, type OrderLines, OrderService } from './orders.ts';

const pad = (n: number): string => String(n).padStart(3);

function show(inventory: Inventory, label: string): void {
  console.log(`\n[${label}]  sku: on_hand / reserved / available`);
  for (const [sku, { onHand, reserved, available }] of inventory.snapshot()) {
    console.log(`  ${sku.padEnd(8)} ${pad(onHand)} / ${pad(reserved)} / ${pad(available)}`);
  }
}

/** Places an order, or prints why it was rejected. */
function tryPlace(shop: OrderService, lines: OrderLines): Order | undefined {
  try {
    return shop.place(lines);
  } catch (error) {
    if (!(error instanceof OutOfStock)) {
      throw error;
    }
    console.log(`order rejected: ${error.message}`);
    return undefined;
  }
}

function main(): void {
  const inventory = new Inventory({ keyboard: 10, mouse: 5, monitor: 2 });
  const shop = new OrderService(inventory);

  const a = shop.place({ keyboard: 3, mouse: 2 });
  tryPlace(shop, { monitor: 1, mouse: 4 });
  show(inventory, 'after orders');

  shop.ship(a.id);
  show(inventory, `after shipping ${a.id}`);

  // Support handles a "cancel my order" request.
  shop.cancel(a.id);
  show(inventory, `after cancel ${a.id}`);

  const c = tryPlace(shop, { mouse: 5 });
  if (c) {
    shop.ship(c.id);
    show(inventory, `after shipping ${c.id}`);
  }

  console.log('\naudit log:');
  for (const line of audit.entries()) {
    console.log(`  ${line}`);
  }
}

main();
