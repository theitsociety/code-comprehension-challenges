import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { Schedule } from './schedule.ts';
import { BookingRefused, BookingService } from './service.ts';

describe('booking service', () => {
  let schedule = new Schedule();
  let desk = new BookingService(schedule);

  beforeEach(() => {
    schedule = new Schedule();
    desk = new BookingService(schedule);
  });

  test('room too small', () => {
    assert.throws(() => desk.book('Kew', 'tom', 'LON', 'Crit', '2027-03-11 14:00', 60, 6), BookingRefused);
  });

  test('outside office hours in room time', () => {
    // 19:30 in San Francisco is 06:30 the next morning in Istanbul
    assert.throws(() => desk.book('Galata', 'maya', 'SF', '1:1', '2027-03-10 19:30', 30, 2), BookingRefused);
  });

  test('an overlap across offices is refused', () => {
    desk.book('Bosphorus', 'deniz', 'IST', 'Review', '2027-03-11 09:30', 60, 6);
    assert.throws(
      () => desk.book('Bosphorus', 'tom', 'LON', 'Sync', '2027-03-11 07:00', 30, 3), // 10:00 Istanbul
      BookingRefused,
    );
  });

  test('back to back is fine', () => {
    desk.book('Kew', 'tom', 'LON', 'A', '2027-03-11 14:00', 60, 4);
    desk.book('Kew', 'ana', 'IST', 'B', '2027-03-11 18:00', 60, 4); // 15:00 London
    assert.deepEqual(schedule.agenda('Kew', '2027-03-11').map((b) => b.title), ['A', 'B']);
  });
});
