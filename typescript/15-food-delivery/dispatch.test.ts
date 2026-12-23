import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Dispatcher } from './dispatch.ts';
import { Courier, type Order, type Restaurant } from './models.ts';

const ROMA: Restaurant = { name: 'Pizza Roma', location: [1, 0], prepMinutes: 15 };
const T0 = 18 * 60;

describe('dispatcher', () => {
  test('the nearest free courier gets the order', () => {
    const dispatcher = new Dispatcher([new Courier('Far', [6, 6]), new Courier('Near', [0, 0])]);
    const order: Order = { id: 1, customer: 'Lena', restaurant: ROMA, address: [3, 1], placedAt: T0 };
    assert.deepEqual(dispatcher.place(order, T0), [order]);
    assert.equal(order.courier, 'Near');
  });

  test('the ETA waits for the food, then adds the ride', () => {
    const dispatcher = new Dispatcher([new Courier('Ana', [0, 0])]);
    const order: Order = { id: 1, customer: 'Lena', restaurant: ROMA, address: [3, 1], placedAt: T0 };
    dispatcher.place(order, T0);
    assert.equal(order.pickupAt, T0 + 15); // ready after 15 min
    assert.equal(order.eta, T0 + 27); // 3 km at 15 km/h
  });

  test('a delivery frees the courier for a waiting order', () => {
    const dispatcher = new Dispatcher([new Courier('Ana', [0, 0])]);
    const first: Order = { id: 1, customer: 'Lena', restaurant: ROMA, address: [3, 1], placedAt: T0 };
    const second: Order = { id: 2, customer: 'Noor', restaurant: ROMA, address: [0, 3], placedAt: T0 };
    dispatcher.place(first, T0);
    assert.deepEqual(dispatcher.place(second, T0), []);
    assert.deepEqual(dispatcher.delivered(first, T0 + 27), [second]);
    assert.equal(second.courier, 'Ana');
  });
});
