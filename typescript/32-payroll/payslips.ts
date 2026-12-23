/** Pay slips: hours grouped by kind of pay, and the gross amount. */

import type { Employee } from './staff.ts';

const KINDS: Record<number, string> = { 1: 'Regular', 1.25: 'Weekend', 1.5: 'Overtime' };

export class PaySlip {
  readonly employee: Employee;
  readonly hours = new Map<number, number>(); // multiplier -> hours

  constructor(employee: Employee) {
    this.employee = employee;
  }

  add(multiplier: number, hours: number): void {
    if (hours > 0) {
      this.hours.set(multiplier, this.hoursAt(multiplier) + hours);
    }
  }

  amount(multiplier: number): number {
    return Math.round(this.hoursAt(multiplier) * this.employee.hourlyRate * multiplier);
  }

  get gross(): number {
    return [...this.hours.keys()].reduce((sum, multiplier) => sum + this.amount(multiplier), 0);
  }

  render(): string {
    const out = [`Pay slip: ${this.employee.name}`];
    for (const multiplier of [...this.hours.keys()].sort((a, b) => a - b)) {
      const hours = this.hoursAt(multiplier).toFixed(1).padStart(5);
      const rate = dollars(this.employee.hourlyRate * multiplier, 6);
      out.push(`  ${KINDS[multiplier].padEnd(9)} ${hours} h x ${rate} = ${dollars(this.amount(multiplier), 8)}`);
    }
    const totalHours = [...this.hours.values()].reduce((sum, hours) => sum + hours, 0);
    out.push(`  ${'Total'.padEnd(9)} ${totalHours.toFixed(1).padStart(5)} h            ${dollars(this.gross, 8)}`);
    return out.join('\n');
  }

  private hoursAt(multiplier: number): number {
    return this.hours.get(multiplier) ?? 0;
  }
}

function dollars(cents: number, width: number): string {
  return `$${(cents / 100).toFixed(2).padStart(width)}`;
}
