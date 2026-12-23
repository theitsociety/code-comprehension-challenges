/** Booking and completing rides. */

import { CITY, quote, type Fare, type FareRules } from './fares.ts';
import { findPromo, promoDiscount } from './promos.ts';
import type { Receipt } from './receipts.ts';

export interface Ride {
  id: string;
  rider: string;
  surge: number;
  promoCode: string | null;
  estimate: Fare;
}

export class RideService {
  private readonly rules: FareRules;
  private readonly rides = new Map<string, Ride>();
  private nextId = 101;

  constructor(rules: FareRules = CITY) {
    this.rules = rules;
  }

  /** Shows the rider an estimate. Surge is locked in at booking time. */
  book(rider: string, estKm: number, estMinutes: number, surge: number, promoCode: string | null = null): Ride {
    const estimate = quote(this.rules, estKm, estMinutes, surge, findPromo(promoCode));
    const ride = { id: `R${this.nextId++}`, rider, surge, promoCode, estimate };
    this.rides.set(ride.id, ride);
    return ride;
  }

  /** Prices the ride with the real distance and time and charges the rider. */
  complete(rideId: string, km: number, minutes: number): Receipt {
    const ride = this.rides.get(rideId);
    if (!ride) {
      throw new Error(`no open ride ${rideId}`);
    }
    this.rides.delete(rideId);
    const promo = findPromo(ride.promoCode);
    const fare = quote(this.rules, km, minutes, ride.surge, promo);
    const discount = promo ? promoDiscount(promo, fare.total) : 0;
    return { rideId, rider: ride.rider, fare, discount, charged: fare.total - discount };
  }
}
