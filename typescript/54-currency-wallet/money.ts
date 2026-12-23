/** Money amounts are integers in each currency's minor unit: 1050 is 10.50 USD, but 1,050 JPY. */

const DECIMALS = { USD: 2, EUR: 2, GBP: 2, JPY: 0 };
export type Currency = keyof typeof DECIMALS;

/** From whole units (12.345 USD) to the minor unit (1235 cents), rounded. */
export function toMinor(value: number, currency: Currency): number {
  return Math.round(value * 10 ** DECIMALS[currency]);
}

export function toUnits(amount: number, currency: Currency): number {
  return amount / 10 ** DECIMALS[currency];
}

/** Just the number, for example "2.50". */
export function plain(amount: number, currency: Currency): string {
  return toUnits(amount, currency).toFixed(DECIMALS[currency]);
}

export function fmt(amount: number, currency: Currency): string {
  const digits = DECIMALS[currency];
  const options = { minimumFractionDigits: digits, maximumFractionDigits: digits };
  return `${toUnits(amount, currency).toLocaleString('en-US', options)} ${currency}`;
}
