/**
 * Bookings and the ledger that stores them, per room. Dates are ISO strings like '2026-05-01'.
 *
 * A booking covers the nights from checkIn up to (not including) checkOut, so one guest can check out
 * on the same day the next guest checks in.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

let nextId = 1;

export interface Booking {
  readonly id: number;
  readonly guest: string;
  readonly roomNumber: string;
  readonly checkIn: string;
  readonly checkOut: string;
  cancelled: boolean;
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return (Date.parse(checkOut) - Date.parse(checkIn)) / DAY_MS;
}

export function overlaps(booking: Booking, checkIn: string, checkOut: string): boolean {
  return booking.checkIn < checkOut && checkIn < booking.checkOut;
}

export class Ledger {
  private byRoom = new Map<string, Booking[]>();

  add(guest: string, roomNumber: string, checkIn: string, checkOut: string): Booking {
    const booking: Booking = { id: nextId++, guest, roomNumber, checkIn, checkOut, cancelled: false };
    this.byRoom.set(roomNumber, [...(this.byRoom.get(roomNumber) ?? []), booking]);
    return booking;
  }

  cancel(bookingId: number): void {
    const booking = this.all().find((b) => b.id === bookingId);
    if (!booking) {
      throw new Error(`no booking ${bookingId}`);
    }
    booking.cancelled = true;
  }

  isFree(roomNumber: string, checkIn: string, checkOut: string): boolean {
    for (const booking of this.byRoom.get(roomNumber) ?? []) {
      if (booking.cancelled) {
        continue;
      }
      return !overlaps(booking, checkIn, checkOut);
    }
    return true;
  }

  forRoom(roomNumber: string): Booking[] {
    return (this.byRoom.get(roomNumber) ?? []).filter((b) => !b.cancelled);
  }

  all(): Booking[] {
    return [...this.byRoom.values()].flat();
  }
}
