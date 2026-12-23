import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { Hotel, NoRoomAvailable } from './hotel.ts';
import type { Room } from './rooms.ts';
import { available } from './search.ts';

const ROOMS: Room[] = [
  { number: '101', kind: 'double', nightlyRateCents: 12000 },
  { number: '201', kind: 'suite', nightlyRateCents: 26000 },
];

describe('hotel', () => {
  let hotel: Hotel;

  beforeEach(() => {
    hotel = new Hotel(ROOMS);
  });

  test('an overlapping stay is refused', () => {
    hotel.book('Ana', 'double', '2026-05-01', '2026-05-04');
    assert.throws(() => hotel.book('Ben', 'double', '2026-05-03', '2026-05-06'), NoRoomAvailable);
  });

  test("check-in on the previous guest's check-out day", () => {
    hotel.book('Ana', 'double', '2026-05-01', '2026-05-04');
    const b = hotel.book('Ben', 'double', '2026-05-04', '2026-05-06');
    assert.equal(b.roomNumber, '101');
  });

  test('a cancelled booking frees the room', () => {
    const first = hotel.book('Ana', 'suite', '2026-05-01', '2026-05-04');
    hotel.cancel(first.id);
    const b = hotel.book('Ben', 'suite', '2026-05-02', '2026-05-03');
    assert.equal(b.roomNumber, '201');
  });

  test('the search prices the whole stay', () => {
    const offers = available(ROOMS, hotel.ledger, 'suite', '2026-05-01', '2026-05-04');
    assert.deepEqual(offers.map((o) => [o.room.number, o.nights, o.priceCents]), [['201', 3, 78000]]);
  });
});
