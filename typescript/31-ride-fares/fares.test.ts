import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CITY, quote } from './fares.ts';
import { findPromo } from './promos.ts';
import { RideService } from './rides.ts';

describe('quote', () => {
  test('a plain fare', () => {
    assert.equal(quote(CITY, 5, 10).total, 250 + 600 + 300);
  });

  test('surge and minimum fare', () => {
    assert.equal(quote(CITY, 5, 10, 2).total, 2300);
    assert.equal(quote(CITY, 0.5, 2).total, 800);
  });

  test('the promo is capped', () => {
    const fare = quote(CITY, 30, 40, 1, findPromo(' welcome20 '));
    assert.equal(fare.discount, 500);
    assert.equal(fare.total, fare.subtotal - 500);
  });
});

describe('ride service', () => {
  test('a receipt without a promo matches the quote', () => {
    const service = new RideService();
    const ride = service.book('ana', 6, 14, 1);
    const receipt = service.complete(ride.id, 6, 14);
    assert.equal(receipt.charged, ride.estimate.total);
  });
});
