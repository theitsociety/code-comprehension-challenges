/** The waiting list, as a priority queue: most urgent level first, then earliest arrival. */

import type { Patient } from './patients.ts';

interface Entry {
  readonly level: number;
  readonly arrived: number;
  readonly id: string;
}

/** Negative when a goes before b. */
function compare(a: Entry, b: Entry): number {
  return a.level - b.level || a.arrived - b.arrived;
}

export class TriageQueue {
  private entries: Entry[] = []; // always in order, next one first
  private patients = new Map<string, Patient>(); // everyone still waiting, by id

  add(patient: Patient): void {
    const entry: Entry = { level: patient.level, arrived: patient.arrived, id: patient.id };
    const index = this.entries.findIndex((other) => compare(entry, other) < 0);
    this.entries.splice(index === -1 ? this.entries.length : index, 0, entry);
    this.patients.set(patient.id, patient);
  }

  /** A patient leaves without being seen. Their entry is skipped later. */
  remove(patientId: string): Patient | undefined {
    const patient = this.patients.get(patientId);
    this.patients.delete(patientId);
    return patient;
  }

  nextPatient(): Patient | undefined {
    let entry = this.entries.shift();
    while (entry) {
      const patient = this.remove(entry.id);
      if (patient) {
        return patient;
      }
      entry = this.entries.shift();
    }
    return undefined;
  }

  /** Everyone still waiting, in the order they'll be seen (for the waiting-room board). */
  waiting(): Patient[] {
    return [...this.patients.values()].sort(compare);
  }
}
