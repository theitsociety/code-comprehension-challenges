import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { Booking } from './booking.ts';
import { CheckInDesk } from './checkin.ts';
import { BagRejected } from './fees.ts';

describe('check-in', () => {
  let desk: CheckInDesk;

  beforeEach(() => {
    desk = new CheckInDesk();
  });

  test('standard fare: first bag free, second charged', () => {
    const mia = new Booking('AAA111').add('P1', 'Mia', 'standard');
    assert.equal(desk.checkBag(mia, 20).fee, 0);
    assert.equal(desk.checkBag(mia, 20).fee, 45);
    assert.equal(desk.checkBag(mia, 20).fee, 70);
  });

  test('an overweight bag', () => {
    const tom = new Booking('BBB222').add('P1', 'Tom', 'flex');
    const tag = desk.checkBag(tom, 26);
    assert.equal(tag.fee, 60);
    assert.deepEqual(tag.reasons, ['overweight']);
  });

  test('business allows heavier bags', () => {
    const eve = new Booking('CCC333').add('P1', 'Eve', 'business');
    assert.equal(desk.checkBag(eve, 31).fee, 0);
  });

  test('a too heavy bag is rejected and not counted', () => {
    const kai = new Booking('DDD444').add('P1', 'Kai', 'standard');
    assert.throws(() => desk.checkBag(kai, 33), BagRejected);
    assert.equal(desk.checkBag(kai, 20).bagNumber, 1);
  });
});
