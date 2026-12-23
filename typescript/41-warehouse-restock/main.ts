/** One night of restock planning. */

import { daysOfCover, loadItems } from './inventory.ts';
import { reorderPoint } from './planning.ts';
import { PurchaseOrderBook } from './purchasing.ts';
import { SUPPLIERS } from './suppliers.ts';

const right = (value: string | number, width: number): string => String(value).padStart(width);

function main(): void {
  const items = loadItems();
  const book = new PurchaseOrderBook([
    { number: 'PO-0001', supplier: 'shentech', sku: 'power-bank', quantity: 100 },
  ]);

  console.log(`${'sku'.padEnd(13)} on hand on order per day     lasts lead time reorder at`);
  for (const item of items) {
    const supplier = SUPPLIERS[item.supplier];
    console.log(
      `${item.sku.padEnd(13)} ${right(item.onHand, 7)} ${right(book.onOrder(item.sku), 8)}` +
        ` ${right(item.dailyDemand, 7)} ${right(daysOfCover(item).toFixed(1), 6)} d` +
        ` ${right(supplier.leadTime, 6)} wk ${right(reorderPoint(item, supplier), 10)}`,
    );
  }

  console.log('\nnew purchase orders:');
  const raised = book.nightlyRun(items);
  for (const po of raised) {
    const supplier = SUPPLIERS[po.supplier].name;
    console.log(`  ${po.number}  ${supplier.padEnd(9)} ${po.sku.padEnd(13)} ${right(po.quantity, 5)}`);
  }
  if (raised.length === 0) {
    console.log('  none');
  }
  console.log(`\nopen purchase orders: ${book.openOrders.length}`);
}

main();
