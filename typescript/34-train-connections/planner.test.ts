import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { applyNotice } from './disruptions.ts';
import { earliestArrival } from './planner.ts';
import { parseTime, Timetable } from './timetable.ts';

function smallNetwork(): Timetable {
  const timetable = new Timetable();
  timetable.addTrain('IC 1', [['HC', null, '08:00'], ['RT', '09:10', '09:12'], ['SU', '10:00', null]]);
  timetable.addTrain('RE 7', [['RT', null, '09:14'], ['SU', '09:45', null]]);
  timetable.addTrain('RE 5', [['RT', null, '09:20'], ['SU', '09:50', null]]);
  timetable.addTrain('IC 3', [['HC', null, '09:00'], ['RT', '10:10', '10:12'], ['SU', '11:00', null]]);
  return timetable;
}

describe('planner', () => {
  test('changes to a faster train', () => {
    const journey = earliestArrival(smallNetwork(), 'HC', 'SU', parseTime('07:50'));
    assert.deepEqual(journey?.legs.map((leg) => leg.train), ['IC 1', 'RE 5']);
    assert.equal(journey?.arrives, parseTime('09:50'));
  });

  test('respects the minimum change time', () => {
    const journey = earliestArrival(smallNetwork(), 'HC', 'SU', parseTime('07:50'));
    assert.ok(journey);
    assert.ok(!journey.legs.some((leg) => leg.train === 'RE 7')); // 4 minutes at Riverton is too short
  });

  test('a cancelled train is not used', () => {
    const timetable = smallNetwork();
    applyNotice(timetable, 'CANCEL IC 1');
    const journey = earliestArrival(timetable, 'HC', 'SU', parseTime('07:50'));
    assert.deepEqual(journey?.legs.map((leg) => leg.train), ['IC 3']);
  });

  test('an extra train is used', () => {
    const timetable = smallNetwork();
    earliestArrival(timetable, 'HC', 'SU', parseTime('07:50'));
    applyNotice(timetable, 'EXTRA RE 9 HC 07:55 RT 08:40 SU 09:20');
    const journey = earliestArrival(timetable, 'HC', 'SU', parseTime('07:50'));
    assert.deepEqual(journey?.legs.map((leg) => leg.train), ['RE 9']);
  });
});
