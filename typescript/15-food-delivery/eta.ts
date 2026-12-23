/** Pickup time and ETA for a courier taking an order. */

import { travelMinutes } from './geo.ts';
import type { Courier, Order } from './models.ts';

function foodReadyAt(order: Order): number {
  return order.placedAt + order.restaurant.prepMinutes;
}

/** The courier waits at the restaurant if the food isn't ready yet. */
export function estimate(courier: Courier, order: Order, now: number): { pickupAt: number; eta: number } {
  const atRestaurant = now + travelMinutes(courier.location, order.restaurant.location);
  const pickupAt = Math.max(atRestaurant, foodReadyAt(order));
  return { pickupAt, eta: pickupAt + travelMinutes(order.restaurant.location, order.address) };
}
