/** Pay rules for hourly staff. */

export const OVERTIME_AFTER = 40; // hours per week at the normal rate
const OVERTIME_RATE = 1.5;
const WEEKEND_RATE = 1.25;

/** Overtime and weekend rates don't stack: the higher one wins. */
export function rateMultiplier({ onWeekend, overtime }: { onWeekend: boolean; overtime: boolean }): number {
  let multiplier = 1;
  if (onWeekend) {
    multiplier = Math.max(multiplier, WEEKEND_RATE);
  }
  if (overtime) {
    multiplier = Math.max(multiplier, OVERTIME_RATE);
  }
  return multiplier;
}
