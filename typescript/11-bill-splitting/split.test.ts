import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Bill } from './bill.ts';
import { settleUp } from './settle.ts';
import { foodShares, personTotals } from './split.ts';

describe('split', () => {
  test('a shared dish is split evenly', () => {
    const pizza = { name: 'Pizza', price: 20, sharedBy: ['Ana', 'Ben'] };
    const salad = { name: 'Salad', price: 8, sharedBy: ['Ana'] };
    const bill = new Bill([pizza, salad], 0, 0, 'Ana');
    assert.deepEqual(foodShares(bill), new Map([['Ana', 18], ['Ben', 10]]));
  });

  test('tax and tip are added to each share', () => {
    const steak = { name: 'Steak', price: 60, sharedBy: ['Ana'] };
    const pasta = { name: 'Pasta', price: 40, sharedBy: ['Ben'] };
    const bill = new Bill([steak, pasta], 0.0875, 0.18, 'Ana');
    assert.equal(bill.total(), 126.75);
    assert.deepEqual(personTotals(bill), new Map([['Ana', 76.05], ['Ben', 50.7]]));
  });

  test('the payer does not pay themselves', () => {
    const bill = new Bill([{ name: 'Pizza', price: 20, sharedBy: ['Ana', 'Ben', 'Cem', 'Dan'] }], 0, 0, 'Ana');
    assert.deepEqual(settleUp(bill), [
      { sender: 'Ben', receiver: 'Ana', amount: 5 },
      { sender: 'Cem', receiver: 'Ana', amount: 5 },
      { sender: 'Dan', receiver: 'Ana', amount: 5 },
    ]);
  });
});
