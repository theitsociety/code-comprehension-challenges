/** Offices, their rooms and their local time. Offsets are fixed (no daylight saving) to keep things simple. */

export type OfficeCode = 'IST' | 'LON' | 'SF';
export type RoomName = 'Bosphorus' | 'Galata' | 'Kew' | 'Presidio';

export interface Office {
  readonly city: string;
  readonly utcOffset: number; // hours
}

export interface Room {
  readonly name: RoomName;
  readonly office: Office;
  readonly capacity: number;
}

export const OFFICES: Record<OfficeCode, Office> = {
  IST: { city: 'Istanbul', utcOffset: 3 },
  LON: { city: 'London', utcOffset: 0 },
  SF: { city: 'San Francisco', utcOffset: -8 },
};

export const ROOMS: Record<RoomName, Room> = {
  Bosphorus: { name: 'Bosphorus', office: OFFICES.IST, capacity: 8 },
  Galata: { name: 'Galata', office: OFFICES.IST, capacity: 4 },
  Kew: { name: 'Kew', office: OFFICES.LON, capacity: 4 },
  Presidio: { name: 'Presidio', office: OFFICES.SF, capacity: 10 },
};

export const OPENS = 7; // office hours, room local time
export const CLOSES = 20;

/** A moment in time, and the UTC offset (hours) of the clock it is read on. */
export interface ZonedTime {
  readonly utcMs: number;
  readonly utcOffset: number;
}

const HOUR_MS = 3_600_000;

/** Reads text like '2027-03-11 09:30' on the office's clock. */
export function parseLocal(text: string, office: Office): ZonedTime {
  const utcMs = Date.parse(`${text.replace(' ', 'T')}Z`) - office.utcOffset * HOUR_MS;
  return { utcMs, utcOffset: office.utcOffset };
}

/** The same moment on another office's clock. */
export function inOffice(time: ZonedTime, office: Office): ZonedTime {
  return { ...time, utcOffset: office.utcOffset };
}

/** Date and clock time as read in the time's own zone, e.g. { date: '2027-03-11', clock: '09:30' }. */
export function localParts(time: ZonedTime): { date: string; clock: string } {
  const iso = new Date(time.utcMs + time.utcOffset * HOUR_MS).toISOString();
  return { date: iso.slice(0, 10), clock: iso.slice(11, 16) };
}
