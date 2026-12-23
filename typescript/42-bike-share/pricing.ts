/**
 * Ride prices, in cents.
 *
 * Casual riders pay a $1.00 unlock fee; members unlock for free. The first 30 minutes
 * are included, then each started 15 minutes costs $0.75. A single ride never costs
 * more than the $15.00 day pass.
 */

const UNLOCK_CENTS = 100;
const INCLUDED_MINUTES = 30;
const BLOCK_MINUTES = 15;
const BLOCK_CENTS = 75;
const DAY_PASS_CENTS = 1500;

export function fareCents(minutes: number, member: boolean): number {
  const unlock = member ? 0 : UNLOCK_CENTS;
  const extraMinutes = Math.max(0, minutes - INCLUDED_MINUTES);
  const blocks = Math.floor(extraMinutes / BLOCK_MINUTES);
  return Math.min(unlock + blocks * BLOCK_CENTS, DAY_PASS_CENTS);
}

export function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
