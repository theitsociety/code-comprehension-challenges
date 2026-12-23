import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { daysOfCover, type Item } from './inventory.ts';
import { orderQuantity } from './planning.ts';
import { PurchaseOrderBook } from './purchasing.ts';
import type { Supplier } from './suppliers.ts';

const PRINTCO: Supplier = { name: 'PrintCo', leadTime: 1, minOrder: 24, packSize: 12 };

describe('restock', () => {
  test('no order when stock is high', () => {
    const item: Item = { sku: 'tape', onHand: 1000, dailyDemand: 4, safetyStock: 10, supplier: 'printco' };
    assert.equal(orderQuantity(item, PRINTCO, item.onHand), 0);
  });

  test('an order is whole packs and at least the minimum', () => {
    const item: Item = { sku: 'tape', onHand: 0, dailyDemand: 1, safetyStock: 0, supplier: 'printco' };
    const quantity = orderQuantity(item, PRINTCO, 0);
    assert.equal(quantity, 24);
    assert.equal(quantity % PRINTCO.packSize, 0);
  });

  test('open orders count as stock', () => {
    const item: Item = { sku: 'tape', onHand: 5, dailyDemand: 4, safetyStock: 10, supplier: 'printco' };
    const book = new PurchaseOrderBook([{ number: 'PO-0001', supplier: 'printco', sku: 'tape', quantity: 500 }]);
    assert.equal(book.position(item), 505);
    assert.deepEqual(book.nightlyRun([item]), []);
  });

  test('days of cover', () => {
    const item: Item = { sku: 'tape', onHand: 30, dailyDemand: 4, safetyStock: 10, supplier: 'printco' };
    assert.equal(daysOfCover(item), 7.5);
  });
});
