/** Tracks three habits over the first two weeks of June 2026 and prints the summary on Sunday the 14th. */

import { Tracker } from './tracker.ts';

const TODAY = '2026-06-14';

const CHECK_INS = {
  'Read 20 pages': [1, 2, 3, 4, 5, 10, 11, 12, 13, 14],
  Run: [2, 4, 6, 9, 10, 11],
  Meditate: [12, 13],
};

function june(day: number): string {
  return `2026-06-${String(day).padStart(2, '0')}`;
}

/** '2026-06-14' -> 'Sun 14 Jun 2026' */
function longDate(day: string): string {
  return new Date(day).toUTCString().slice(0, 16).replace(',', '');
}

function main(): void {
  const tracker = new Tracker();
  for (const [name, days] of Object.entries(CHECK_INS)) {
    tracker.add(name);
    for (const day of days) {
      tracker.checkIn(name, june(day));
    }
    console.log(`${name.padEnd(14)} checked in on June ${days.join(', ')}`);
  }

  console.log(`\nsummary for ${longDate(TODAY)}`);
  console.log(`  ${'habit'.padEnd(14)} ${'this week'.padStart(9)} ${'current'.padStart(8)} ${'longest'.padStart(8)}`);
  for (const row of tracker.summary(TODAY)) {
    const counts = [
      String(row.thisWeek).padStart(9), String(row.currentStreak).padStart(8), String(row.longestStreak).padStart(8),
    ];
    console.log(`  ${row.habit.padEnd(14)} ${counts.join(' ')}`);
  }
}

main();
