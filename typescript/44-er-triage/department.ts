/** The emergency department: arrivals, re-triage and doctors, minute by minute. */

import { escalateOverdue } from './escalation.ts';
import { CONSULT_MINUTES, formatTime, LEVEL_NAMES, type Patient } from './patients.ts';
import { TriageQueue } from './triage-queue.ts';

export class EmergencyDepartment {
  readonly queue = new TriageQueue();
  readonly patients: Patient[] = [];
  readonly log: string[] = [];
  private freeAt: Map<string, number>; // doctor -> when they can take the next patient

  constructor(doctors: string[], opensAt: number) {
    this.freeAt = new Map([...doctors].sort().map((doctor) => [doctor, opensAt]));
  }

  arrive(patient: Patient): void {
    this.patients.push(patient);
    this.queue.add(patient);
    this.note(patient.arrived, `${patient.name} arrives, level ${patient.level} (${LEVEL_NAMES[patient.level]})`);
  }

  leftWithoutBeingSeen(patientId: string, now: number): void {
    const patient = this.queue.remove(patientId);
    if (patient) {
      this.note(now, `${patient.name} leaves without being seen`);
    }
  }

  /** Runs once a minute: re-triage first, then every free doctor takes the next patient. */
  tick(now: number): void {
    for (const patient of escalateOverdue(this.queue.waiting(), now)) {
      this.note(now, `${patient.name} re-triaged to level ${patient.level} after a long wait`);
    }
    for (const [doctor, freeAt] of this.freeAt) {
      const patient = freeAt <= now ? this.queue.nextPatient() : undefined;
      if (!patient) {
        continue;
      }
      patient.seenAt = now;
      patient.seenBy = doctor;
      this.freeAt.set(doctor, now + CONSULT_MINUTES[patient.level]);
      this.note(now, `${doctor} sees ${patient.name} (level ${patient.level})`);
    }
  }

  private note(when: number, text: string): void {
    this.log.push(`${formatTime(when)}  ${text}`);
  }
}
