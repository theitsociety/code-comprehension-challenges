/**
 * Rental prices: whole weeks at the weekly rate, the days left over at the daily rate, extras per day.
 *
 * Returning late: up to 59 minutes is free; after that, every started day is charged as an extra rental day.
 */

import { type CarClass, type Extra, EXTRAS_PER_DAY } from './fleet.ts';

const GRACE_SECONDS = 59 * 60;
const DAY_SECONDS = 24 * 60 * 60;

/** Leftover days never cost more than another whole week. */
export function basePrice(carClass: CarClass, days: number): number {
  const weeks = Math.floor(days / 7);
  const rest = days % 7;
  return weeks * carClass.weeklyCents + Math.min(rest * carClass.dailyCents, carClass.weeklyCents);
}

export function extrasPrice(extras: readonly Extra[], days: number): number {
  return extras.reduce((sum, extra) => sum + EXTRAS_PER_DAY[extra], 0) * days;
}

export function lateDays(lateSeconds: number): number {
  if (lateSeconds <= GRACE_SECONDS) {
    return 0;
  }
  return Math.ceil(lateSeconds / DAY_SECONDS);
}

export function lateFee(carClass: CarClass, extras: readonly Extra[], lateSeconds: number): number {
  const days = lateDays(lateSeconds);
  return days * carClass.dailyCents + extrasPrice(extras, days);
}
