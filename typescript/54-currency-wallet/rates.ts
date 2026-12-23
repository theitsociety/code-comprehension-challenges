/** Exchange rates from the rate feed, expressed per 1 USD. */

import type { Currency } from './money.ts';

export type Rates = Record<Currency, number>;

export class RateBook {
  private perUsd: Rates;
  updatedAt: Date;

  constructor(perUsd: Omit<Rates, 'USD'>, at: Date) {
    this.perUsd = { USD: 1, ...perUsd };
    this.updatedAt = at;
  }

  /** The feed sends only the currencies that moved. */
  publish(perUsd: Partial<Rates>, at: Date): void {
    Object.assign(this.perUsd, perUsd);
    this.updatedAt = at;
  }

  /** Units of each currency per 1 USD. */
  get table(): Rates {
    return this.perUsd;
  }

  rate(source: Currency, target: Currency): number {
    return this.perUsd[target] / this.perUsd[source];
  }
}
