/** A showing of a film, and booking seats for it. */

import { type SeatMap, SeatTaken } from './seating.ts';

export interface Booking {
  customer: string;
  seats: string[];
}

export class Showing {
  readonly film: string;
  readonly startsAt: string;
  readonly seatMap: SeatMap;
  private bookings: Booking[] = [];

  constructor(film: string, startsAt: string, seatMap: SeatMap) {
    this.film = film;
    this.startsAt = startsAt;
    this.seatMap = seatMap;
  }

  get soldOut(): boolean {
    return this.seatMap.freeCount() === 0;
  }

  /** Books all the seats or none of them. */
  book(customer: string, seats: string[]): Booking {
    if (this.soldOut) {
      throw new SeatTaken('this showing is sold out');
    }
    for (const seat of seats) {
      if (!this.seatMap.isFree(seat)) {
        throw new SeatTaken(`${seat} is already taken`);
      }
    }
    for (const seat of seats) {
      this.seatMap.take(seat);
    }
    const booking = { customer, seats: [...seats] };
    this.bookings.push(booking);
    return booking;
  }

  seatsSold(): number {
    return this.bookings.reduce((sum, booking) => sum + booking.seats.length, 0);
  }
}
