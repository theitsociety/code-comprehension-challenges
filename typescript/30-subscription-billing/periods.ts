/** Billing periods (calendar months) and proration. Dates are ISO strings, e.g. '2027-03-16'. */

const DAY_MS = 24 * 60 * 60 * 1000;

function daysBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / DAY_MS;
}

export class BillingPeriod {
  readonly start: string;
  readonly end: string; // last day of the period

  constructor(start: string, end: string) {
    this.start = start;
    this.end = end;
  }

  static monthOf(day: string): BillingPeriod {
    const [year, month] = day.split('-').map(Number);
    const last = new Date(Date.UTC(year, month, 0)).getUTCDate(); // day 0 of the next month
    return new BillingPeriod(`${day.slice(0, 7)}-01`, `${day.slice(0, 7)}-${last}`);
  }

  get days(): number {
    return daysBetween(this.start, this.end) + 1;
  }

  /** Days of the period the customer still has, starting on `fromDay`. */
  daysLeft(fromDay: string): number {
    if (fromDay < this.start || fromDay > this.end) {
      throw new RangeError(`${fromDay} is outside ${this.start}..${this.end}`);
    }
    return daysBetween(fromDay, this.end);
  }
}

/** The part of a monthly price that covers `fromDay` to the end of the period, in cents. */
export function prorate(monthlyPrice: number, period: BillingPeriod, fromDay: string): number {
  return Math.round((monthlyPrice * period.daysLeft(fromDay)) / period.days);
}
