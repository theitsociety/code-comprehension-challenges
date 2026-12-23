import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Order, Pizza } from './order.ts';
import { receipt } from './pricing.ts';

describe('pricing', () => {
  test('toppings cost more on bigger pizzas', () => {
    assert.equal(new Pizza('small', ['olives']).price(), 1000);
    assert.equal(new Pizza('large', ['olives']).price(), 1700);
  });

  test('an unknown topping is rejected', () => {
    assert.throws(() => new Pizza('medium').add('chocolate'), /unknown topping/);
  });

  test('no deal for a small order', () => {
    const order = new Order('Ana');
    order.addPizza(new Pizza('large', ['onions']));
    order.addPizza(new Pizza('medium', ['onions']));
    assert.equal(receipt(order).total, 1700 + 1350);
  });

  test('the family deal takes 20 percent off large pizzas', () => {
    const order = new Order('Ben');
    order.addPizza(new Pizza('large', ['onions']));
    order.addPizza(new Pizza('large', ['olives', 'peppers']));
    order.drinks = 1;
    assert.equal(receipt(order).total, Math.round((1700 + 1900) * 0.8) + 250);
  });
});
