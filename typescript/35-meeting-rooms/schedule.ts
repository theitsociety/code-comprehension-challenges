/** All bookings, grouped per room and day so conflict checks only look at one day's bookings. */

import { overlaps, type Booking } from './bookings.ts';
import { inOffice, localParts, ROOMS, type RoomName } from './offices.ts';

function dayKey(booking: Booking): string {
  return `${booking.room} ${localParts(booking.start).date}`;
}

export class Schedule {
  private readonly byDay = new Map<string, Booking[]>(); // key: room and date, see dayKey

  add(booking: Booking): void {
    const key = dayKey(booking);
    this.byDay.set(key, [...(this.byDay.get(key) ?? []), booking]);
  }

  conflicts(booking: Booking): Booking[] {
    const sameDay = this.byDay.get(dayKey(booking)) ?? [];
    return sameDay.filter((other) => overlaps(other, booking));
  }

  /** The room's bookings on `day` ('2027-03-11') in the room's own time zone, earliest first. */
  agenda(room: RoomName, day: string): Booking[] {
    const { office } = ROOMS[room];
    return [...this.byDay.values()]
      .flat()
      .filter((b) => b.room === room && localParts(inOffice(b.start, office)).date === day)
      .sort((a, b) => a.start.utcMs - b.start.utcMs);
  }
}
