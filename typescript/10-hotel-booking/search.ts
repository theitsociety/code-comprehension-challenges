/** Availability search: which rooms of a kind are free for a stay, and what it costs. */

import { nightsBetween, type Ledger } from './bookings.ts';
import type { Room, RoomKind } from './rooms.ts';

export interface Offer {
  room: Room;
  nights: number;
  priceCents: number;
}

export function available(
  rooms: Room[], ledger: Ledger, kind: RoomKind, checkIn: string, checkOut: string,
): Offer[] {
  if (checkOut <= checkIn) {
    throw new Error('check-out must be after check-in');
  }
  const nights = nightsBetween(checkIn, checkOut);
  return rooms
    .filter((room) => room.kind === kind && ledger.isFree(room.number, checkIn, checkOut))
    .map((room) => ({ room, nights, priceCents: room.nightlyRateCents * nights }));
}
