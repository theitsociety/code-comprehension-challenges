/** Bookings. Times are ZonedTimes in the organizer's office time zone. */

import { OFFICES, parseLocal, type OfficeCode, type RoomName, type ZonedTime } from './offices.ts';

let nextId = 1;

export interface Booking {
  readonly id: number;
  readonly room: RoomName;
  readonly organizer: string;
  readonly title: string;
  readonly start: ZonedTime;
  readonly end: ZonedTime;
  readonly attendees: number;
}

export function overlaps(a: Booking, b: Booking): boolean {
  return a.room === b.room && a.start.utcMs < b.end.utcMs && b.start.utcMs < a.end.utcMs;
}

/** `localStart` is what the organizer typed, e.g. '2027-03-11 09:30', in their own office time. */
export function newBooking(
  room: RoomName, organizer: string, officeCode: OfficeCode, title: string,
  localStart: string, minutes: number, attendees: number,
): Booking {
  const start = parseLocal(localStart, OFFICES[officeCode]);
  const end = { ...start, utcMs: start.utcMs + minutes * 60_000 };
  return { id: nextId++, room, organizer, title, start, end, attendees };
}
