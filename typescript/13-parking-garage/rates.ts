/** The garage's price list. */

const MINUTES_PER_DAY = 24 * 60;

export class RateCard {
  readonly hourlyCents: number;
  readonly dailyCapCents: number;
  readonly graceMinutes: number;

  constructor(hourlyCents = 400, dailyCapCents = 2400, graceMinutes = 15) {
    this.hourlyCents = hourlyCents;
    this.dailyCapCents = dailyCapCents;
    this.graceMinutes = graceMinutes;
  }

  /** Every started hour is charged; each 24 hours costs at most the daily cap. */
  feeCents(minutes: number): number {
    if (minutes <= this.graceMinutes) {
      return 0;
    }
    const days = Math.floor(minutes / MINUTES_PER_DAY);
    const rest = minutes % MINUTES_PER_DAY;
    const hours = Math.floor(rest / 60);
    return days * this.dailyCapCents + Math.min(hours * this.hourlyCents, this.dailyCapCents);
  }
}
