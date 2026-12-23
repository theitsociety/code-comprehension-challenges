/** End-of-week badges. */

import type { StepLog } from './tracker.ts';

const GOAL_GETTER_DAYS = 5; // daily goal met on at least this many days of the week
const BIG_DAY_STEPS = 20_000;

export function longestStreak(log: StepLog, monday: string): number {
  let best = 0;
  let current = 0;
  for (const day of log.week(monday)) {
    current = log.goalMet(day) ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return best;
}

export function weeklyBadges(log: StepLog, monday: string): string[] {
  const days = log.week(monday);
  const badges: string[] = [];
  const met = days.filter((day) => log.goalMet(day)).length;
  if (met >= GOAL_GETTER_DAYS) {
    badges.push(`Goal getter (${met} of 7 days)`);
  }
  if (log.weeklyTotal(monday) >= log.goals.weeklySteps) {
    badges.push('Weekly goal reached');
  }
  if (days.some((day) => log.stepsOn(day) >= BIG_DAY_STEPS)) {
    badges.push('Big day (20k+ steps)');
  }
  if (longestStreak(log, monday) === 7) {
    badges.push('Perfect week');
  }
  return badges;
}
