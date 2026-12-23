import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { fareCents } from './pricing.ts';
import { billedMinutes } from './rentals.ts';
import { Station, StationFull } from './stations.ts';
import { BikeShare } from './system.ts';

const at = (clock: string): Date => new Date(`2026-06-03T${clock}Z`);

describe('pricing', () => {
  test('the first 30 minutes are included', () => {
    assert.equal(fareCents(30, false), 100);
    assert.equal(fareCents(30, true), 0);
  });

  test('extra blocks', () => {
    assert.equal(fareCents(45, false), 175);
    assert.equal(fareCents(60, true), 150);
  });

  test('day pass cap', () => {
    assert.equal(fareCents(600, false), 1500);
  });
});

describe('bike share', () => {
  test('a full station keeps the ride going', () => {
    const share = new BikeShare([new Station('A', 2, ['B1']), new Station('B', 1, ['B2'])]);
    share.rent('ana', 'A', at('08:00:00'));
    assert.throws(() => share.giveBack('ana', 'B', at('08:10:00')), StationFull);
    const ride = share.giveBack('ana', 'A', at('08:10:01'));
    assert.equal(billedMinutes(ride), 11);
    assert.deepEqual(share.stations.get('A')?.bikes, ['B1']);
  });
});
