/** Patients and triage levels (a 5-level scale like ESI or Manchester). All times are minutes since midnight. */

export const LEVEL_NAMES: Readonly<Record<number, string>> = {
  1: 'resuscitation',
  2: 'emergent',
  3: 'urgent',
  4: 'less urgent',
  5: 'non-urgent',
};

/** Longest a patient should wait at each level before being re-assessed, in minutes. */
export const MAX_WAIT: Readonly<Record<number, number>> = { 1: 0, 2: 15, 3: 30, 4: 60, 5: 120 };

/** Typical time a doctor spends with a patient at each level, in minutes. */
export const CONSULT_MINUTES: Readonly<Record<number, number>> = { 1: 60, 2: 45, 3: 30, 4: 20, 5: 10 };

export class Patient {
  readonly id: string;
  readonly name: string;
  level: number;
  readonly arrived: number;
  triagedAt: number; // last (re-)assessment
  seenAt: number | null = null;
  seenBy: string | null = null;

  constructor(id: string, name: string, level: number, arrived: number) {
    if (!(level in LEVEL_NAMES)) {
      throw new Error(`triage level must be 1-5, got ${level}`);
    }
    this.id = id;
    this.name = name;
    this.level = level;
    this.arrived = arrived;
    this.triagedAt = arrived;
  }

  waitMinutes(): number | null {
    return this.seenAt === null ? null : this.seenAt - this.arrived;
  }
}

/** 545 -> '09:05'. */
export function formatTime(minutes: number | null): string {
  if (minutes === null) {
    return '--:--';
  }
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}
