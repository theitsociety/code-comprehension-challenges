/** Assigns orders to couriers and frees couriers when they deliver. */

import { estimate } from './eta.ts';
import { travelMinutes } from './geo.ts';
import type { AssignedOrder, Courier, Order } from './models.ts';

export class Dispatcher {
  readonly couriers: Courier[];
  private readonly waiting: Order[] = [];
  private readonly onTheWay = new Map<string, Courier>(); // for the customer's live map

  constructor(couriers: Courier[]) {
    this.couriers = couriers;
  }

  /** Returns the orders that got a courier. */
  place(order: Order, now: number): AssignedOrder[] {
    this.waiting.push(order);
    return this.assignWaiting(now);
  }

  delivered(order: Order, now: number): AssignedOrder[] {
    order.deliveredAt = now;
    const courier = this.onTheWay.get(order.customer);
    if (!courier) {
      return []; // the app sometimes reports a delivery twice
    }
    this.onTheWay.delete(order.customer);
    courier.currentOrder = null;
    courier.location = order.address;
    return this.assignWaiting(now);
  }

  courierFor(customer: string): Courier | undefined {
    return this.onTheWay.get(customer);
  }

  private nearestFree(order: Order): Courier | undefined {
    const ride = (c: Courier): number => travelMinutes(c.location, order.restaurant.location);
    const free = this.couriers.filter((c) => c.free);
    return free.sort((a, b) => ride(a) - ride(b) || (a.name < b.name ? -1 : 1))[0];
  }

  private assignWaiting(now: number): AssignedOrder[] {
    const assigned: AssignedOrder[] = [];
    while (this.waiting.length > 0) {
      const order = this.waiting[0];
      const courier = this.nearestFree(order);
      if (!courier) {
        break;
      }
      this.waiting.shift();
      assigned.push(Object.assign(order, estimate(courier, order, now), { courier: courier.name }));
      courier.currentOrder = order.id;
      this.onTheWay.set(order.customer, courier);
    }
    return assigned;
  }
}
