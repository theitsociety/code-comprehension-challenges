/**
 * Reorder rules.
 *
 * Reorder point = what we'll sell while waiting for a delivery, plus safety stock.
 * When stock (on hand + on order) drops to it, we order enough to get back up to
 * the reorder point plus two more weeks of demand.
 */

import type { Item } from './inventory.ts';
import type { Supplier } from './suppliers.ts';

const REVIEW_DAYS = 14;

export function reorderPoint(item: Item, supplier: Supplier): number {
  const demandWhileWaiting = item.dailyDemand * supplier.leadTime;
  return Math.ceil(demandWhileWaiting + item.safetyStock);
}

export function orderUpTo(item: Item, supplier: Supplier): number {
  return reorderPoint(item, supplier) + Math.ceil(item.dailyDemand * REVIEW_DAYS);
}

/** Units to order for a stock position, or 0 if we don't need to order yet. */
export function orderQuantity(item: Item, supplier: Supplier, position: number): number {
  if (position > reorderPoint(item, supplier)) {
    return 0;
  }
  const wanted = Math.max(orderUpTo(item, supplier) - position, supplier.minOrder);
  const packs = Math.ceil(wanted / supplier.packSize);
  return packs * supplier.packSize;
}
