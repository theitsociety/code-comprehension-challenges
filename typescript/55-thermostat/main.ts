/** Monday evening and Tuesday with the living-room thermostat (week of 12 January 2026). */

import { dayAndTime, degrees, status, timeline } from './display.ts';
import { WeeklySchedule } from './schedule.ts';
import { Thermostat } from './thermostat.ts';

const MONDAY = '2026-01-12';
const TUESDAY = '2026-01-13';

function main(): void {
  const schedule = new WeeklySchedule();
  schedule.setDays([0, 1, 2, 3, 4], [['06:30', 20], ['08:30', 17], ['17:30', 21], ['22:30', 17]]);
  schedule.setDays([5, 6], [['08:00', 20.5], ['23:00', 17]]);
  const livingRoom = new Thermostat(schedule);
  const printStatus = (moment: string) => console.log(status(moment, livingRoom.target(moment)));

  // Monday breakfast: the app shows tomorrow's plan.
  printStatus(`${MONDAY}T07:00`);
  console.log("Tuesday's plan, as shown on Monday morning:");
  console.log(timeline(livingRoom.dayPlan(TUESDAY)).join('\n'));

  // Monday night: it's chilly, so hold 21 °C until the next scheduled change.
  const hold = livingRoom.holdTemperature(21, `${MONDAY}T22:45`);
  console.log(`\nHold ${degrees(hold.temp)} from ${dayAndTime(hold.start)} until ${dayAndTime(hold.until)}`);

  for (const moment of [`${MONDAY}T23:30`, `${TUESDAY}T00:30`, `${TUESDAY}T03:00`, `${TUESDAY}T06:45`]) {
    printStatus(moment);
  }

  livingRoom.leave(`${TUESDAY}T08:15`);
  printStatus(`${TUESDAY}T12:00`);
  livingRoom.comeHome();
  printStatus(`${TUESDAY}T18:00`);
}

main();
