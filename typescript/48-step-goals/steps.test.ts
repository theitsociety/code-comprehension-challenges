import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { longestStreak, weeklyBadges } from './badges.ts';
import { addDays, StepLog } from './tracker.ts';

const MONDAY = '2026-05-04';

describe('step goals', () => {
  let log: StepLog;

  beforeEach(() => {
    log = new StepLog();
  });

  test('syncs add up', () => {
    log.sync(MONDAY, 3_000);
    log.sync(MONDAY, 9_500);
    assert.equal(log.stepsOn(MONDAY), 12_500);
    assert.equal(log.goalMet(MONDAY), true);
  });

  test('a short day misses the goal', () => {
    log.sync(MONDAY, 8_000);
    assert.equal(log.goalMet(MONDAY), false);
  });

  test('streak and badges', () => {
    [12_000, 11_000, 15_000, 2_000, 13_000, 14_000, 21_000].forEach((steps, i) => log.sync(addDays(MONDAY, i), steps));
    assert.equal(longestStreak(log, MONDAY), 3);
    assert.deepEqual(weeklyBadges(log, MONDAY), [
      'Goal getter (6 of 7 days)',
      'Weekly goal reached',
      'Big day (20k+ steps)',
    ]);
  });
});
