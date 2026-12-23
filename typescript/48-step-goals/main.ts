/** One week of phone syncs, then the Sunday-night report. */

import { longestStreak, weeklyBadges } from './badges.ts';
import { addDays, StepLog } from './tracker.ts';

const MONDAY = '2026-05-04';

const SYNCS: [dayOffset: number, steps: number][] = [
  [0, 5_100], [0, 3_100],
  [1, 7_400], [1, 5_000],
  [2, 6_500], [2, 3_500],
  [3, 11_050],
  [4, 4_300], [4, 6_000],
  [5, 9_000], [5, 12_500],
  [6, 4_800],
];

function formatDay(day: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(day).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
}

function formatSteps(steps: number): string {
  return steps.toLocaleString('en-US');
}

function main(): void {
  const log = new StepLog({ dailySteps: 10_000, weeklySteps: 70_000 });
  for (const [dayOffset, steps] of SYNCS) {
    log.sync(addDays(MONDAY, dayOffset), steps);
  }

  const weekOf = formatDay(MONDAY, { month: 'short', day: '2-digit' });
  console.log(`Week of ${weekOf}  (daily goal ${formatSteps(log.goals.dailySteps)})`);
  for (const day of log.week(MONDAY)) {
    const mark = log.goalMet(day) ? 'goal met' : '-';
    console.log(`  ${formatDay(day, { weekday: 'short' })}  ${formatSteps(log.stepsOn(day)).padStart(7)}  ${mark}`);
  }

  console.log(`\nWeekly total: ${formatSteps(log.weeklyTotal(MONDAY))} of ${formatSteps(log.goals.weeklySteps)}`);
  console.log(`Longest streak: ${longestStreak(log, MONDAY)} days`);
  console.log('Badges:');
  for (const badge of weeklyBadges(log, MONDAY)) {
    console.log(`  * ${badge}`);
  }
}

main();
