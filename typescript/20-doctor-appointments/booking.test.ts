import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { BookingService, SlotUnavailable } from './booking.ts';
import { at, type Doctor, formatTime } from './doctors.ts';
import { allSlots } from './slots.ts';

const MONDAY = '2026-04-13';
const DOCTOR: Doctor = { id: 'D1', name: 'Dr. Test', slotMinutes: 30, hours: { 1: [[at(9), at(10, 45)]] } };

describe('booking', () => {
  let desk: BookingService;

  beforeEach(() => {
    desk = new BookingService([DOCTOR]);
  });

  test('slots must end by the end of the period', () => {
    assert.deepEqual(allSlots(DOCTOR, MONDAY).map(formatTime), ['09:00', '09:30', '10:00']);
  });

  test('a slot cannot be booked twice', () => {
    desk.book('D1', 'Priya', MONDAY, at(9));
    assert.throws(() => desk.book('D1', 'Tom', MONDAY, at(9)), SlotUnavailable);
  });

  test('first free skips booked slots', () => {
    desk.book('D1', 'Priya', MONDAY, at(9));
    assert.equal(desk.firstFree('D1', MONDAY), at(9, 30));
  });

  test('a cancelled appointment leaves the schedule', () => {
    const appointment = desk.book('D1', 'Priya', MONDAY, at(9));
    desk.cancel(appointment.id);
    assert.equal(appointment.status, 'cancelled');
    assert.deepEqual(desk.schedule('D1', MONDAY), []);
  });
});
