import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Cart } from './cart.ts';
import { checkout, discountCents } from './checkout.ts';

describe('checkout', () => {
  test('adding the same product twice adds up', () => {
    const cart = new Cart();
    cart.add('MUG-01');
    cart.add('MUG-01', 2);
    assert.equal(cart.subtotalCents(), 3750);
  });

  test('a coupon takes a percentage off', () => {
    assert.equal(discountCents(10000, 'SPRING10'), 1000);
    assert.equal(discountCents(10000, 'welcome15'), 1500);
    assert.equal(discountCents(10000, 'NOPE'), 0);
  });

  test('a big order ships free', () => {
    const cart = new Cart();
    cart.add('TEE-M', 3);
    const receipt = checkout(cart);
    assert.equal(receipt.shippingCents, 0);
    assert.equal(receipt.totalCents, 5997);
  });
});
