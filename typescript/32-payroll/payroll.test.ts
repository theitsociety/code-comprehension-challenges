import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { runPayroll } from './payroll.ts';
import { rateMultiplier } from './rates.ts';
import { Shift, type Employee } from './staff.ts';

const ANA: Employee = { id: 'e1', name: 'Ana', hourlyRate: 2000 };

/** One shift for Ana on each of the first `days` days of March 2027 (the 1st is a Monday). */
function dailyShifts(days: number, start: string, end: string): Shift[] {
  return Array.from({ length: days }, (_, i) => new Shift('e1', `2027-03-0${i + 1}`, start, end));
}

describe('rates', () => {
  test('rates do not stack', () => {
    assert.equal(rateMultiplier({ onWeekend: true, overtime: true }), 1.5);
    assert.equal(rateMultiplier({ onWeekend: true, overtime: false }), 1.25);
  });
});

describe('payroll', () => {
  test('a regular week', () => {
    const [slip] = runPayroll([ANA], dailyShifts(5, '09:00', '17:00'));
    assert.deepEqual([...slip.hours], [[1, 40]]);
    assert.equal(slip.gross, 80_000);
  });

  test('hours over forty are overtime', () => {
    const [slip] = runPayroll([ANA], dailyShifts(5, '08:00', '18:00'));
    assert.deepEqual([...slip.hours], [[1, 40], [1.5, 10]]);
  });

  test('a new week starts from zero', () => {
    const shifts = [...dailyShifts(7, '08:00', '18:00'), new Shift('e1', '2027-03-08', '09:00', '17:00')];
    const [slip] = runPayroll([ANA], shifts);
    assert.deepEqual([...slip.hours], [[1, 48], [1.5, 30]]);
  });
});
