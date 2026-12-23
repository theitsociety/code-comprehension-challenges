/** Employees and the shifts they worked. */

export interface Employee {
  readonly id: string;
  readonly name: string;
  readonly hourlyRate: number; // cents
}

export class Shift {
  readonly employeeId: string;
  readonly start: Date;
  readonly end: Date;

  /** Builds a shift from text, e.g. new Shift('e1', '2027-03-01', '09:00', '17:30'). */
  constructor(employeeId: string, day: string, start: string, end: string) {
    this.employeeId = employeeId;
    this.start = new Date(`${day}T${start}Z`);
    this.end = new Date(`${day}T${end}Z`);
  }

  get hours(): number {
    return (this.end.getTime() - this.start.getTime()) / 3_600_000;
  }

  get onWeekend(): boolean {
    return [0, 6].includes(this.start.getUTCDay()); // Sunday or Saturday
  }

  /** The Monday this shift's week starts on, e.g. '2027-03-01'. */
  get week(): string {
    const monday = new Date(this.start);
    monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
    return monday.toISOString().slice(0, 10);
  }
}
