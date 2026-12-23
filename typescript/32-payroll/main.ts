/** Payroll for the week of March 1, 2027 (Monday) at the corner café. */

import { runPayroll } from './payroll.ts';
import { Shift, type Employee } from './staff.ts';

function main(): void {
  const employees: Employee[] = [
    { id: 'e1', name: 'Ana (manager)', hourlyRate: 2200 },
    { id: 'e2', name: 'Ben (barista)', hourlyRate: 1800 },
    { id: 'e3', name: 'Cara (weekend)', hourlyRate: 1700 },
  ];
  const shifts = [
    new Shift('e1', '2027-03-01', '07:00', '16:00'),
    new Shift('e2', '2027-03-01', '11:00', '19:00'),
    new Shift('e1', '2027-03-02', '07:00', '16:00'),
    new Shift('e1', '2027-03-03', '07:00', '16:00'),
    new Shift('e2', '2027-03-03', '11:00', '19:00'),
    new Shift('e1', '2027-03-04', '07:00', '16:00'),
    new Shift('e1', '2027-03-05', '07:00', '16:00'),
    new Shift('e2', '2027-03-06', '08:00', '16:00'),
    new Shift('e3', '2027-03-06', '09:00', '15:00'),
    new Shift('e3', '2027-03-07', '09:00', '15:00'),
  ];
  for (const slip of runPayroll(employees, shifts)) {
    console.log(`${slip.render()}\n`);
  }
}

main();
