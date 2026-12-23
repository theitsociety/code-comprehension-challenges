import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Habit } from './habits.ts';
import { Tracker } from './tracker.ts';

function june(...days: number[]): string[] {
  return days.map((day) => `2026-06-${String(day).padStart(2, '0')}`);
}

describe('habits', () => {
  test('the longest streak finds the longest run', () => {
    const habit = new Habit('Read', june(1, 2, 3, 5, 6));
    assert.equal(habit.longestStreak(), 3);
  });

  test("the current streak still counts before today's check-in", () => {
    const habit = new Habit('Read', june(11, 12, 13));
    assert.equal(habit.currentStreak('2026-06-14'), 3);
  });

  test('the current streak includes today', () => {
    const habit = new Habit('Run', june(12, 13, 14));
    assert.equal(habit.currentStreak('2026-06-14'), 3);
  });

  test('checking in twice on one day counts once', () => {
    const habit = new Habit('Run', june(1));
    habit.checkIn('2026-06-02');
    habit.checkIn('2026-06-02');
    assert.deepEqual(habit.days, new Set(june(1, 2)));
  });

  test('a habit can only be added once', () => {
    const tracker = new Tracker();
    tracker.add('Run');
    assert.throws(() => tracker.add('Run'), /already tracking/);
  });
});
