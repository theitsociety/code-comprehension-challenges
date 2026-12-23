/** Restaurants, couriers and orders. Times are minutes since midnight. */

import type { Point } from './geo.ts';

export interface Restaurant {
  readonly name: string;
  readonly location: Point;
  readonly prepMinutes: number;
}

export class Courier {
  readonly name: string;
  location: Point;
  currentOrder: number | null = null; // order id

  constructor(name: string, location: Point) {
    this.name = name;
    this.location = location;
  }

  get free(): boolean {
    return this.currentOrder === null;
  }
}

export interface Order {
  readonly id: number;
  readonly customer: string;
  readonly restaurant: Restaurant;
  readonly address: Point;
  readonly placedAt: number;
  courier?: string;
  pickupAt?: number;
  eta?: number;
  deliveredAt?: number;
}

/** An order that got a courier. */
export type AssignedOrder = Order & { courier: string; pickupAt: number; eta: number };
