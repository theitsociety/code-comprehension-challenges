/** Warehouse stock. Units are either free to sell or reserved for an order that hasn't shipped yet. */

export class OutOfStock extends Error {}

export interface StockLevel {
  onHand: number;
  reserved: number;
  available: number;
}

export class Inventory {
  private onHand: Map<string, number>; // physically in the warehouse
  private reserved = new Map<string, number>(); // promised to pending orders

  constructor(stock: Record<string, number>) {
    this.onHand = new Map(Object.entries(stock));
  }

  available(sku: string): number {
    return (this.onHand.get(sku) ?? 0) - (this.reserved.get(sku) ?? 0);
  }

  reserve(sku: string, qty: number): void {
    if (this.available(sku) < qty) {
      throw new OutOfStock(`${sku}: wanted ${qty}, only ${this.available(sku)} available`);
    }
    add(this.reserved, sku, qty);
  }

  /** Gives reserved units back (the order will not ship). */
  release(sku: string, qty: number): void {
    add(this.reserved, sku, -qty);
  }

  /** The reserved units leave the warehouse. */
  commit(sku: string, qty: number): void {
    add(this.reserved, sku, -qty);
    add(this.onHand, sku, -qty);
  }

  snapshot(): Map<string, StockLevel> {
    const levels = new Map<string, StockLevel>();
    for (const [sku, onHand] of this.onHand) {
      levels.set(sku, { onHand, reserved: this.reserved.get(sku) ?? 0, available: this.available(sku) });
    }
    return levels;
  }
}

function add(counts: Map<string, number>, sku: string, qty: number): void {
  counts.set(sku, (counts.get(sku) ?? 0) + qty);
}
