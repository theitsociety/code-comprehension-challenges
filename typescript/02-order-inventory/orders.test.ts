import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Inventory, OutOfStock } from './inventory.ts';
import { OrderService } from './orders.ts';

function openShop(): { inventory: Inventory; shop: OrderService } {
  const inventory = new Inventory({ keyboard: 10, mouse: 5 });
  return { inventory, shop: new OrderService(inventory) };
}

describe('order service', () => {
  test('placing an order reserves stock', () => {
    const { inventory, shop } = openShop();
    shop.place({ mouse: 2 });
    assert.equal(inventory.available('mouse'), 3);
  });

  test('a rejected order reserves nothing', () => {
    const { inventory, shop } = openShop();
    assert.throws(() => shop.place({ keyboard: 1, mouse: 9 }), OutOfStock);
    assert.equal(inventory.available('keyboard'), 10);
  });

  test('shipping removes units from the warehouse', () => {
    const { inventory, shop } = openShop();
    const order = shop.place({ mouse: 2 });
    shop.ship(order.id);
    assert.deepEqual(inventory.snapshot().get('mouse'), { onHand: 3, reserved: 0, available: 3 });
  });

  test('cancelling a pending order gives the stock back', () => {
    const { inventory, shop } = openShop();
    const order = shop.place({ mouse: 2 });
    shop.cancel(order.id);
    assert.equal(inventory.available('mouse'), 5);
  });
});
