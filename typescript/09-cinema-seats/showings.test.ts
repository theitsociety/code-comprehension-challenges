import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { SeatMap, SeatTaken } from './seating.ts';
import { Showing } from './showings.ts';

function newShowing(): Showing {
  return new Showing('Test film', '20:00', new SeatMap('ABC', 4));
}

describe('showing', () => {
  test('booked seats are no longer free', () => {
    const showing = newShowing();
    showing.book('Lina', ['A1', 'A2']);
    assert.equal(showing.seatMap.isFree('A1'), false);
    assert.equal(showing.seatMap.isFree('A2'), false);
    assert.equal(showing.seatMap.isFree('A3'), true);
  });

  test('a seat cannot be sold twice', () => {
    const showing = newShowing();
    showing.book('Lina', ['B2']);
    assert.throws(() => showing.book('Omar', ['B1', 'B2']), SeatTaken);
    assert.equal(showing.seatMap.isFree('B1'), true);
  });

  test('an unknown seat is rejected', () => {
    assert.throws(() => newShowing().book('Lina', ['E1']), RangeError);
  });
});
