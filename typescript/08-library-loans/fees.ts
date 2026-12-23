/** Late fees: a fixed amount per day late, capped at the book's replacement fee. Dates are 'YYYY-MM-DD' strings. */

const FEE_PER_DAY_CENTS = 25;
const MAX_FEE_CENTS = 1500;
const DAY_MS = 24 * 60 * 60 * 1000;

function daysLate(due: string, returned: string): number {
  return Math.max(0, (Date.parse(returned) - Date.parse(due)) / DAY_MS);
}

export function lateFeeCents(due: string, returned: string): number {
  return Math.min(daysLate(due, returned) * FEE_PER_DAY_CENTS, MAX_FEE_CENTS);
}
