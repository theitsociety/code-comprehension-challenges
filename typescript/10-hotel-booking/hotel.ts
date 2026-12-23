/** The front desk: books the first free room of the kind the guest asks for. */

import { Ledger, type Booking } from './bookings.ts';
import type { Room, RoomKind } from './rooms.ts';
import { available } from './search.ts';

export class NoRoomAvailable extends Error {}

export class Hotel {
  readonly rooms: Room[];
  readonly ledger = new Ledger();

  constructor(rooms: Room[]) {
    this.rooms = rooms;
  }

  book(guest: string, kind: RoomKind, checkIn: string, checkOut: string): Booking {
    const offers = available(this.rooms, this.ledger, kind, checkIn, checkOut);
    if (offers.length === 0) {
      throw new NoRoomAvailable(`no ${kind} free from ${checkIn} to ${checkOut}`);
    }
    return this.ledger.add(guest, offers[0].room.number, checkIn, checkOut);
  }

  cancel(bookingId: number): void {
    this.ledger.cancel(bookingId);
  }
}
