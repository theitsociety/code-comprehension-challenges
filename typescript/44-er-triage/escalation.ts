/** Re-triage: a patient who has waited too long at their level moves one level up. */

import { MAX_WAIT, type Patient } from './patients.ts';

function isOverdue(patient: Patient, now: number): boolean {
  return patient.level > 1 && now - patient.triagedAt > MAX_WAIT[patient.level];
}

/** Moves every overdue patient up one level. Returns the ones that changed. */
export function escalateOverdue(patients: Patient[], now: number): Patient[] {
  const escalated = patients.filter((patient) => isOverdue(patient, now));
  for (const patient of escalated) {
    patient.level -= 1;
    patient.triagedAt = now;
  }
  return escalated;
}
