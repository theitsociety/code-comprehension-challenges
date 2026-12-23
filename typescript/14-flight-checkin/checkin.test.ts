import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CheckInDesk } from './checkin.ts';
import { Passenger } from './passengers.ts';
import { SeatMap } from './seatmap.ts';
import { runUpgrades } from './upgrades.ts';

function smallFlight(): CheckInDesk {
  const seatMap = new SeatMap({
    business: { rows: [1], letters: 'AC' },
    economy: { rows: [20, 21], letters: 'ABC' },
  });
  return new CheckInDesk('IT1', seatMap);
}

describe('check-in', () => {
  test('check-in gives a seat and a group', () => {
    const desk = smallFlight();
    assert.equal(desk.checkIn(new Passenger('Ross', 'business')).group, 1);
    const kim = desk.checkIn(new Passenger('Kim', 'economy', 'gold'));
    assert.deepEqual([kim.cabin, kim.seat, kim.group], ['economy', '20A', 2]);
    const jo = desk.checkIn(new Passenger('Jo', 'economy'));
    assert.deepEqual([jo.seat, jo.group], ['20B', 5]);
  });

  test('upgrades go to the best status, then the earliest check-in', () => {
    const desk = smallFlight();
    desk.checkIn(new Passenger('Ross', 'business'));
    desk.checkIn(new Passenger('Sam', 'economy', 'silver'));
    desk.checkIn(new Passenger('Tom', 'economy', 'silver'));
    desk.checkIn(new Passenger('Kim', 'economy', 'gold'));
    assert.deepEqual(runUpgrades(desk), ['Kim (gold) upgraded 20C -> 1C']);
  });

  test('an upgrade moves the passenger and frees the old seat', () => {
    const desk = smallFlight();
    desk.checkIn(new Passenger('Ali', 'economy', 'platinum'));
    runUpgrades(desk);
    const boardingPass = desk.passes.get('Ali');
    assert.deepEqual([boardingPass?.cabin, boardingPass?.seat], ['business', '1A']);
    assert.equal(desk.seatMap.occupant('20A'), undefined);
  });
});
