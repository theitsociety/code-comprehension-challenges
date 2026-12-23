import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import type { Seller } from './commission.ts';
import { Ledger } from './ledger.ts';
import { runWeekly } from './payouts.ts';

const BEA: Seller = { id: 'S1', name: "Bea's Books", category: 'books' };

describe('ledger', () => {
  let ledger: Ledger;

  beforeEach(() => {
    ledger = new Ledger();
  });

  test('a sale keeps our commission', () => {
    assert.equal(ledger.recordSale(BEA, 'O-1', 2500, 1).amountCents, 2300);
  });

  test("a refund takes the seller's share back", () => {
    ledger.recordSale(BEA, 'O-1', 2500, 1);
    const refund = ledger.recordRefund('O-1', 1);
    assert.equal(refund.priceCents, -2500);
    assert.equal(refund.amountCents, -2300);
  });

  test('paid entries are not paid twice', () => {
    ledger.recordSale(BEA, 'O-1', 2500, 1);
    assert.equal(runWeekly(ledger, [BEA], 1).payouts.length, 1);
    assert.deepEqual(runWeekly(ledger, [BEA], 1), { payouts: [], carriedOver: [] });
  });

  test('a negative balance is carried over', () => {
    ledger.recordSale(BEA, 'O-1', 2500, 1);
    runWeekly(ledger, [BEA], 1);
    ledger.recordRefund('O-1', 2);
    assert.deepEqual(runWeekly(ledger, [BEA], 2), { payouts: [], carriedOver: [BEA] });
    assert.equal(ledger.unpaid('S1', 2).length, 1);
  });
});
