/** Doctors and their weekly working hours. A day is an ISO date, a time of day is in minutes since midnight. */

export type Period = readonly [start: number, end: number];

export interface Doctor {
  id: string;
  name: string;
  slotMinutes: number;
  // weekday (0 = Sunday, 1 = Monday) -> working periods that day, e.g. a morning and an afternoon
  hours: Partial<Record<number, readonly Period[]>>;
}

/** at(9, 30) -> 570 */
export function at(hour: number, minute = 0): number {
  return hour * 60 + minute;
}

/** 570 -> '09:30' */
export function formatTime(time: number): string {
  const [hour, minute] = [Math.floor(time / 60), time % 60];
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function periodsOn(doctor: Doctor, day: string): readonly Period[] {
  return doctor.hours[new Date(day).getUTCDay()] ?? [];
}

export const CLINIC: readonly Doctor[] = [
  {
    id: 'D1',
    name: 'Dr. Okafor',
    slotMinutes: 30,
    hours: {
      1: [[at(9), at(12)], [at(13), at(16)]],
      3: [[at(9), at(12)]],
    },
  },
  {
    id: 'D2',
    name: 'Dr. Silva',
    slotMinutes: 20,
    hours: {
      1: [[at(10), at(12)]],
      2: [[at(8), at(11)]],
    },
  },
];
