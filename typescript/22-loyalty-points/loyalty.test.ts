import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { NotEnoughPoints, PointsLedger } from './ledger.ts';
import { Store } from './store.ts';
import { tierFor } from './tiers.ts';

describe('loyalty', () => {
  let ledger: PointsLedger;
  let store: Store;

  beforeEach(() => {
    ledger = new PointsLedger();
    store = new Store(ledger);
  });

  test('tiers by lifetime points', () => {
    assert.equal(tierFor(999).name, 'Bronze');
    assert.equal(tierFor(1000).name, 'Silver');
    assert.equal(tierFor(5000).name, 'Gold');
  });

  test('a Bronze member earns a point per whole dollar', () => {
    assert.equal(store.purchase('Lea', 80_99, '2026-01-10').points, 80);
  });

  test('redeeming uses the oldest points first', () => {
    ledger.earn('Lea', 100, '2025-03-01');
    ledger.earn('Lea', 100, '2025-09-01');
    ledger.redeem('Lea', 150, '2026-01-15');
    // the March lot is used up, so its expiry takes nothing away
    assert.equal(ledger.balance('Lea', '2026-03-15'), 50);
  });

  test('points expire after a year', () => {
    ledger.earn('Lea', 300, '2025-01-10');
    assert.equal(ledger.balance('Lea', '2026-01-09'), 300);
    assert.equal(ledger.balance('Lea', '2026-01-10'), 0);
    assert.throws(() => ledger.redeem('Lea', 150, '2026-01-10'), NotEnoughPoints);
  });
});
