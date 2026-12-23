import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { CannotMakeChange } from './coins.ts';
import { NotEnoughMoney, type Slot, SoldOut, VendingMachine } from './machine.ts';

describe('vending machine', () => {
  let cola: Slot;
  let machine: VendingMachine;

  beforeEach(() => {
    cola = { product: 'cola', price: 150, count: 2 };
    const chips: Slot = { product: 'chips', price: 175, count: 0 };
    machine = new VendingMachine(new Map([['A1', cola], ['B1', chips]]), new Map([[25, 4], [10, 2]]));
  });

  test('gives change, largest coins first', () => {
    assert.deepEqual(machine.buy('A1', [200]), [25, 25]);
    assert.equal(cola.count, 1);
    assert.equal(machine.takings, 150);
  });

  test('a sold out slot refuses', () => {
    assert.throws(() => machine.buy('B1', [200]), SoldOut);
  });

  test('too little money refuses', () => {
    assert.throws(() => machine.buy('A1', [100, 25]), NotEnoughMoney);
    assert.equal(cola.count, 2);
  });

  test('no change available puts the coins back', () => {
    const empty = new VendingMachine(new Map([['A1', cola]]), new Map());
    assert.throws(() => empty.buy('A1', [200]), CannotMakeChange);
    assert.equal(empty.cashTotal(), 0);
  });
});
