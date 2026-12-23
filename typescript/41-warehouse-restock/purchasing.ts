/** Purchase orders: the ones already open, and the nightly run that raises new ones. */

import type { Item } from './inventory.ts';
import { orderQuantity } from './planning.ts';
import { SUPPLIERS } from './suppliers.ts';

export interface PurchaseOrder {
  readonly number: string;
  readonly supplier: string;
  readonly sku: string;
  readonly quantity: number;
}

export class PurchaseOrderBook {
  readonly openOrders: PurchaseOrder[];
  private nextNumber: number;

  constructor(openOrders: PurchaseOrder[]) {
    this.openOrders = [...openOrders];
    this.nextNumber = openOrders.length + 1;
  }

  onOrder(sku: string): number {
    return this.openOrders.filter((po) => po.sku === sku).reduce((sum, po) => sum + po.quantity, 0);
  }

  position(item: Item): number {
    return item.onHand + this.onOrder(item.sku);
  }

  nightlyRun(items: Item[]): PurchaseOrder[] {
    const raised: PurchaseOrder[] = [];
    for (const item of items) {
      const quantity = orderQuantity(item, SUPPLIERS[item.supplier], this.position(item));
      if (quantity > 0) {
        const number = `PO-${String(this.nextNumber++).padStart(4, '0')}`;
        const po: PurchaseOrder = { number, supplier: item.supplier, sku: item.sku, quantity };
        this.openOrders.push(po);
        raised.push(po);
      }
    }
    return raised;
  }
}
