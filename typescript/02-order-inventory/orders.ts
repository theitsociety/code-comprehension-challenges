/** Order lifecycle: PENDING -> SHIPPED, or PENDING -> CANCELLED. */

import * as audit from './audit.ts';
import type { Inventory } from './inventory.ts';
import { orderTotal } from './pricing.ts';

export type OrderLines = Record<string, number>; // sku -> quantity

export interface Order {
  readonly id: string;
  readonly lines: OrderLines;
  readonly total: number;
  status: 'PENDING' | 'SHIPPED' | 'CANCELLED';
}

let nextId = 1;

export class OrderService {
  private inventory: Inventory;
  private orders = new Map<string, Order>();

  constructor(inventory: Inventory) {
    this.inventory = inventory;
  }

  place(lines: OrderLines): Order {
    const reserved: [sku: string, qty: number][] = [];
    try {
      for (const [sku, qty] of Object.entries(lines)) {
        this.inventory.reserve(sku, qty);
        reserved.push([sku, qty]);
      }
    } catch (error) {
      // Roll back the lines we already reserved, then let the caller know.
      for (const [sku, qty] of reserved) {
        this.inventory.release(sku, qty);
      }
      throw error;
    }
    const id = `A${String(nextId++).padStart(3, '0')}`;
    const order: Order = { id, lines: { ...lines }, total: orderTotal(lines), status: 'PENDING' };
    this.orders.set(id, order);
    audit.record(id, `placed ${JSON.stringify(lines)} total $${order.total}`);
    return order;
  }

  ship(orderId: string): void {
    const order = this.find(orderId);
    if (order.status !== 'PENDING') {
      throw new Error(`${orderId} is ${order.status}, can't ship`);
    }
    for (const [sku, qty] of Object.entries(order.lines)) {
      this.inventory.commit(sku, qty);
    }
    order.status = 'SHIPPED';
    audit.record(orderId, 'shipped');
  }

  cancel(orderId: string): void {
    const order = this.find(orderId);
    for (const [sku, qty] of Object.entries(order.lines)) {
      this.inventory.release(sku, qty);
    }
    order.status = 'CANCELLED';
    audit.record(orderId, 'cancelled');
  }

  private find(orderId: string): Order {
    const order = this.orders.get(orderId);
    if (!order) {
      throw new Error(`no order ${orderId}`);
    }
    return order;
  }
}
