import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { WeeklySchedule } from './schedule.ts';
import { Thermostat } from './thermostat.ts';

const MONDAY = '2026-01-12';
const TUESDAY = '2026-01-13';

describe('thermostat', () => {
  let thermostat: Thermostat;

  beforeEach(() => {
    const schedule = new WeeklySchedule();
    schedule.setDays([0, 1, 2, 3, 4, 5, 6], [['07:00', 20], ['22:00', 17]]);
    thermostat = new Thermostat(schedule);
  });

  test('follows the schedule', () => {
    assert.equal(thermostat.target(`${MONDAY}T06:59`).temp, 17);
    assert.equal(thermostat.target(`${MONDAY}T07:00`).temp, 20);
    assert.equal(thermostat.target(`${MONDAY}T22:00`).temp, 17);
  });

  test('a hold lasts until the next change', () => {
    thermostat.target(`${MONDAY}T09:00`);
    const hold = thermostat.holdTemperature(22, `${MONDAY}T10:00`);
    assert.equal(hold.until, `${MONDAY}T22:00`);
    assert.equal(thermostat.target(`${MONDAY}T21:59`).source, 'hold');
    assert.equal(thermostat.target(`${MONDAY}T22:00`).temp, 17);
  });

  test('an overnight hold', () => {
    thermostat.holdTemperature(19, `${MONDAY}T23:00`);
    assert.equal(thermostat.target(`${TUESDAY}T03:00`).temp, 19);
    assert.equal(thermostat.target(`${TUESDAY}T07:30`).temp, 20);
  });

  test('away mode wins and cancels the hold', () => {
    thermostat.holdTemperature(23, `${MONDAY}T08:00`);
    thermostat.leave(`${MONDAY}T09:00`);
    assert.equal(thermostat.target(`${MONDAY}T10:00`).source, 'away');
    thermostat.comeHome();
    assert.equal(thermostat.target(`${MONDAY}T11:00`).temp, 20);
  });
});
