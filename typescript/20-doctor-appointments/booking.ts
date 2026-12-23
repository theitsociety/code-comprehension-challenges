/** The front desk: book, cancel, and look up appointments. */

import { type Doctor, formatTime } from './doctors.ts';
import { freeSlots } from './slots.ts';

export class SlotUnavailable extends Error {}

export interface Appointment {
  readonly id: string;
  readonly doctorId: string;
  readonly patient: string;
  readonly day: string;
  readonly start: number;
  readonly end: number;
  status: 'booked' | 'cancelled';
}

export class BookingService {
  private readonly doctors: ReadonlyMap<string, Doctor>;
  private readonly appointments: Appointment[] = [];
  private nextId = 1;

  constructor(doctors: readonly Doctor[]) {
    this.doctors = new Map(doctors.map((doctor) => [doctor.id, doctor]));
  }

  doctor(doctorId: string): Doctor {
    const doctor = this.doctors.get(doctorId);
    if (!doctor) {
      throw new Error(`no doctor ${doctorId}`);
    }
    return doctor;
  }

  private onDay(doctorId: string, day: string): Appointment[] {
    return this.appointments.filter((a) => a.doctorId === doctorId && a.day === day);
  }

  free(doctorId: string, day: string): number[] {
    return freeSlots(this.doctor(doctorId), day, this.onDay(doctorId, day));
  }

  firstFree(doctorId: string, day: string): number | undefined {
    return this.free(doctorId, day)[0];
  }

  book(doctorId: string, patient: string, day: string, start: number): Appointment {
    const { name, slotMinutes } = this.doctor(doctorId);
    if (!this.free(doctorId, day).includes(start)) {
      throw new SlotUnavailable(`${name} isn't free at ${formatTime(start)}`);
    }
    const id = `AP${this.nextId++}`;
    const appointment: Appointment = { id, doctorId, patient, day, start, end: start + slotMinutes, status: 'booked' };
    this.appointments.push(appointment);
    return appointment;
  }

  cancel(appointmentId: string): void {
    const appointment = this.appointments.find((a) => a.id === appointmentId);
    if (!appointment) {
      throw new Error(`no appointment ${appointmentId}`);
    }
    if (appointment.status !== 'booked') {
      throw new Error(`${appointmentId} is already ${appointment.status}`);
    }
    appointment.status = 'cancelled';
  }

  /** The doctor's booked appointments that day, in time order. */
  schedule(doctorId: string, day: string): Appointment[] {
    return this.onDay(doctorId, day)
      .filter((a) => a.status === 'booked')
      .sort((a, b) => a.start - b.start);
  }
}
