/** Turns working hours into bookable slots, and leaves out the ones that are taken. */

import { type Doctor, periodsOn } from './doctors.ts';

export interface TimeRange {
  start: number;
  end: number;
}

/** Start times of every slot in the doctor's working periods that day. A slot must end by the period's end. */
export function allSlots(doctor: Doctor, day: string): number[] {
  const starts: number[] = [];
  for (const [periodStart, periodEnd] of periodsOn(doctor, day)) {
    for (let slot = periodStart; slot + doctor.slotMinutes <= periodEnd; slot += doctor.slotMinutes) {
      starts.push(slot);
    }
  }
  return starts;
}

export function overlaps(a: TimeRange, b: TimeRange): boolean {
  return a.start < b.end && b.start < a.end;
}

/** Slots that day that don't overlap anything in `taken`. */
export function freeSlots(doctor: Doctor, day: string, taken: readonly TimeRange[]): number[] {
  return allSlots(doctor, day).filter((start) => {
    const slot = { start, end: start + doctor.slotMinutes };
    return !taken.some((range) => overlaps(slot, range));
  });
}
