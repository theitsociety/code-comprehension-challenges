import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CLASSES } from './fleet.ts';
import { basePrice, lateDays } from './pricing.ts';
import { RentalDesk } from './rentals.ts';

test('whole weeks use the weekly rate', () => {
  assert.equal(basePrice(CLASSES.compact, 8), 210_00 + 39_00);
});

test('leftover days never cost more than a week', () => {
  assert.equal(basePrice(CLASSES.compact, 6), 210_00);
});

test('late within the grace period is free', () => {
  assert.equal(lateDays(45 * 60), 0);
});

test('a few hours late costs one day', () => {
  const desk = new RentalDesk([{ plate: 'TEST1', carClass: CLASSES.compact, available: true }]);
  const rental = desk.pickUp('Sam', 'compact', new Date('2026-05-04T10:00Z'), 2, ['gps']);
  const invoice = desk.returnCar(rental.id, new Date('2026-05-06T13:00Z'));
  assert.equal(invoice.lateDays, 1);
  assert.equal(invoice.lateCents, 39_00 + 6_00);
});
