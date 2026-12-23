/** Turns a week's shifts into pay slips. */

import { PaySlip } from './payslips.ts';
import { OVERTIME_AFTER, rateMultiplier } from './rates.ts';
import type { Employee, Shift } from './staff.ts';

/**
 * One pay slip per employee. Shifts are paid in the order they were worked, so the
 * hours that push someone past 40 in a week are the ones paid as overtime.
 */
export function runPayroll(employees: Employee[], shifts: Shift[]): PaySlip[] {
  const slips = new Map(employees.map((e) => [e.id, new PaySlip(e)]));
  const hoursThisWeek = new Map<string, number>();
  const inOrder = [...shifts].sort((a, b) => a.start.getTime() - b.start.getTime());
  for (const shift of inOrder) {
    const key = shift.week;
    const worked = hoursThisWeek.get(key) ?? 0;
    const regular = Math.max(0, Math.min(shift.hours, OVERTIME_AFTER - worked));
    const overtime = shift.hours - regular;
    hoursThisWeek.set(key, worked + shift.hours);

    const slip = slips.get(shift.employeeId);
    if (!slip) {
      throw new Error(`unknown employee: ${shift.employeeId}`);
    }
    slip.add(rateMultiplier({ onWeekend: shift.onWeekend, overtime: false }), regular);
    slip.add(rateMultiplier({ onWeekend: shift.onWeekend, overtime: true }), overtime);
  }
  return [...slips.values()];
}
