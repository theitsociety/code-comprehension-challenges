/** The rental desk: hands out cars and takes them back with an invoice. */

import { type Car, type ClassName, CLASSES, type Extra } from './fleet.ts';
import { basePrice, extrasPrice, lateDays, lateFee } from './pricing.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

export class NoCarAvailable extends Error {}

export interface Rental {
  readonly id: string;
  readonly customer: string;
  readonly car: Car;
  readonly pickedUp: Date;
  readonly dueAt: Date;
  readonly days: number;
  readonly extras: readonly Extra[];
}

export interface Invoice {
  readonly rental: Rental;
  readonly returnedAt: Date;
  readonly baseCents: number;
  readonly extrasCents: number;
  readonly lateDays: number;
  readonly lateCents: number;
}

export function totalCents(invoice: Invoice): number {
  return invoice.baseCents + invoice.extrasCents + invoice.lateCents;
}

export class RentalDesk {
  private readonly cars: readonly Car[];
  private readonly openRentals = new Map<string, Rental>();
  private nextId = 1;

  constructor(cars: readonly Car[]) {
    this.cars = cars;
  }

  pickUp(customer: string, className: ClassName, pickedUp: Date, days: number, extras: readonly Extra[] = []): Rental {
    const car = this.cars.find((c) => c.carClass === CLASSES[className] && c.available);
    if (!car) {
      throw new NoCarAvailable(`no ${className} car free for ${customer}`);
    }
    car.available = false;
    const dueAt = new Date(pickedUp.getTime() + days * DAY_MS);
    const rental: Rental = { id: `R${this.nextId++}`, customer, car, pickedUp, dueAt, days, extras };
    this.openRentals.set(rental.id, rental);
    return rental;
  }

  returnCar(rentalId: string, returnedAt: Date): Invoice {
    const rental = this.openRentals.get(rentalId);
    if (!rental) {
      throw new Error(`no open rental ${rentalId}`);
    }
    this.openRentals.delete(rentalId);
    rental.car.available = true;
    const late = new Date(Math.max(returnedAt.getTime() - rental.dueAt.getTime(), 0));
    const lateSeconds = late.getUTCHours() * 3600 + late.getUTCMinutes() * 60 + late.getUTCSeconds();
    const { carClass } = rental.car;
    return {
      rental,
      returnedAt,
      baseCents: basePrice(carClass, rental.days),
      extrasCents: extrasPrice(rental.extras, rental.days),
      lateDays: lateDays(lateSeconds),
      lateCents: lateFee(carClass, rental.extras, lateSeconds),
    };
  }
}
