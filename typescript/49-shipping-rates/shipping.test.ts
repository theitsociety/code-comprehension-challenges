import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Cart, type Item } from './cart.ts';
import { bracketFor, TooHeavy } from './rates.ts';
import { quote } from './shipping.ts';

const BOOK: Item = { name: 'Book', priceCents: 2500, weightKg: 0.6, warehouse: 'east' };

describe('shipping', () => {
  test('weight brackets', () => {
    assert.deepEqual(bracketFor(0.5), { limitKg: 0.5, priceCents: 499 });
    assert.deepEqual(bracketFor(0.6), { limitKg: 2, priceCents: 799 });
    assert.throws(() => bracketFor(25), TooHeavy);
  });

  test('a big local order ships free', () => {
    const cart = new Cart();
    cart.add(BOOK, 3);
    assert.equal(quote(cart, 'local').free, true);
    assert.equal(quote(cart, 'local').costCents, 0);
  });

  test('a small order pays the zone rate', () => {
    const cart = new Cart();
    cart.add(BOOK);
    assert.equal(quote(cart, 'national').costCents, Math.round(799 * 1.6));
  });

  test('international is never free', () => {
    const cart = new Cart();
    cart.add(BOOK, 3);
    const q = quote(cart, 'international');
    assert.equal(q.costCents, 799 * 3);
    assert.equal(q.parcels.length, 1);
  });
});
