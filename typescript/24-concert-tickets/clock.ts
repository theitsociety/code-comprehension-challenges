/**
 * The box office clock. Every module reads the same one, so a simulation (or a test) can move time forward.
 * Times are minutes since midnight on the day of the sale.
 */

/** timeOf(12, 30) -> 750 */
export function timeOf(hour: number, minute = 0): number {
  return hour * 60 + minute;
}

/** 750 -> '12:30' */
export function formatTime(time: number): string {
  const [hour, minute] = [Math.floor(time / 60), time % 60];
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export class Clock {
  private time: number;

  constructor(start: number) {
    this.time = start;
  }

  now(): number {
    return this.time;
  }

  advance(minutes: number): void {
    this.time += minutes;
  }

  set(time: number): void {
    this.time = time;
  }
}

export const SALE_START = timeOf(10);

export const CLOCK = new Clock(SALE_START);
