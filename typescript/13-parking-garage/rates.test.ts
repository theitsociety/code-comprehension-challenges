import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { RateCard } from './rates.ts';

describe('rate card', () => {
  const rates = new RateCard(400, 2400, 15);

  test('a short stop in the grace period is free', () => {
    assert.equal(rates.feeCents(10), 0);
    assert.equal(rates.feeCents(15), 0);
  });

  test('whole hours', () => {
    assert.equal(rates.feeCents(60), 400);
    assert.equal(rates.feeCents(180), 1200);
  });

  test('a long day is capped', () => {
    assert.equal(rates.feeCents(10 * 60), 2400);
  });

  test('several days', () => {
    assert.equal(rates.feeCents(2 * 24 * 60), 4800);
  });
});
