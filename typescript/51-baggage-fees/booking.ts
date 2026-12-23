/** Bookings and the passengers on them. */

import type { FareClass } from './fares.ts';

export interface Passenger {
  readonly id: string;
  readonly name: string;
  readonly fareClass: FareClass;
  readonly bookingRef: string;
}

export class Booking {
  readonly ref: string;
  readonly passengers: Passenger[] = [];

  constructor(ref: string) {
    this.ref = ref;
  }

  add(id: string, name: string, fareClass: FareClass): Passenger {
    const passenger: Passenger = { id, name, fareClass, bookingRef: this.ref };
    this.passengers.push(passenger);
    return passenger;
  }
}
