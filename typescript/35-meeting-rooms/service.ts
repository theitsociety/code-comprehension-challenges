/** The booking desk: checks a request and puts it in the schedule. */

import { newBooking, type Booking } from './bookings.ts';
import { CLOSES, inOffice, localParts, OPENS, ROOMS, type OfficeCode, type RoomName } from './offices.ts';
import type { Schedule } from './schedule.ts';

export class BookingRefused extends Error {}

export class BookingService {
  private readonly schedule: Schedule;

  constructor(schedule: Schedule) {
    this.schedule = schedule;
  }

  book(
    roomName: RoomName, organizer: string, officeCode: OfficeCode, title: string,
    localStart: string, minutes: number, attendees: number,
  ): Booking {
    const room = ROOMS[roomName];
    const booking = newBooking(roomName, organizer, officeCode, title, localStart, minutes, attendees);
    if (attendees > room.capacity) {
      throw new BookingRefused(`${room.name} seats ${room.capacity}, not ${attendees}`);
    }
    const start = localParts(inOffice(booking.start, room.office));
    const end = localParts(inOffice(booking.end, room.office));
    if (toHours(start.clock) < OPENS || end.date !== start.date || toHours(end.clock) > CLOSES) {
      throw new BookingRefused(`${room.name} is open ${OPENS}:00-${CLOSES}:00 ${room.office.city} time`);
    }
    const clashes = this.schedule.conflicts(booking);
    if (clashes.length > 0) {
      const names = clashes.map((c) => `${c.title} (${c.organizer})`).join(', ');
      throw new BookingRefused(`${room.name} is taken then: ${names}`);
    }
    this.schedule.add(booking);
    return booking;
  }
}

/** '09:30' -> 9.5 */
function toHours(clock: string): number {
  const [hours, minutes] = clock.split(':').map(Number);
  return hours + minutes / 60;
}
