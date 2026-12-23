/** Planning a trip from Harbor City to Summit on a weekday morning, before and after a disruption. */

import { applyNotice } from './disruptions.ts';
import { earliestArrival } from './planner.ts';
import { stationName } from './stations.ts';
import { parseTime, Timetable } from './timetable.ts';

function buildTimetable(): Timetable {
  const timetable = new Timetable();
  timetable.addTrain('IC 101', [
    ['HC', null, '08:00'], ['MB', '08:30', '08:32'], ['RT', '09:10', '09:12'], ['SU', '10:00', null],
  ]);
  timetable.addTrain('RE 201', [['HC', null, '08:10'], ['LS', '09:05', null]]);
  timetable.addTrain('IC 103', [
    ['HC', null, '09:00'], ['MB', '09:30', '09:32'], ['RT', '10:10', '10:12'], ['SU', '11:00', null],
  ]);
  timetable.addTrain('RE 307', [['RT', null, '09:14'], ['SU', '09:45', null]]);
  timetable.addTrain('RE 305', [['RT', null, '09:20'], ['SU', '09:50', null]]);
  timetable.addTrain('RE 309', [['RT', null, '10:20'], ['SU', '10:50', null]]);
  return timetable;
}

function plan(timetable: Timetable, origin: string, destination: string, readyAt: string): void {
  console.log(`\n${stationName(origin)} -> ${stationName(destination)}, leaving after ${readyAt}`);
  const journey = earliestArrival(timetable, origin, destination, parseTime(readyAt));
  console.log(journey ? journey.render() : '  no connection today');
}

function main(): void {
  const timetable = buildTimetable();
  console.log(`trains today: ${timetable.trains().join(', ')}`);
  plan(timetable, 'HC', 'SU', '07:50');

  console.log(`\n${applyNotice(timetable, 'CANCEL IC 101')}`);
  console.log(`trains today: ${timetable.trains().join(', ')}`);
  plan(timetable, 'HC', 'SU', '07:50');
}

main();
