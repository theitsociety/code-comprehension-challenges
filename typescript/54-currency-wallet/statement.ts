/** Per-currency statements with a running balance. */

import { type Currency, fmt } from './money.ts';

export interface StatementLine {
  readonly at: Date;
  readonly currency: Currency;
  readonly description: string;
  readonly amount: number;
  readonly balance: number;
}

/** The time of day (UTC), for example "10:05:40". */
export function clock(at: Date): string {
  return at.toISOString().slice(11, 19);
}

export class Statement {
  private lines: StatementLine[] = [];

  add(line: StatementLine): void {
    this.lines.push(line);
  }

  render(currency: Currency): string[] {
    return this.lines
      .filter((line) => line.currency === currency)
      .map(({ at, description, amount, balance }) => {
        const amounts = [amount, balance].map((value) => fmt(value, currency).padStart(16));
        return `${clock(at)}  ${description.padEnd(28)} ${amounts.join(' ')}`;
      });
  }
}
