/** A shopping cart. Prices are kept in cents to avoid float rounding. */

export interface Item {
  name: string;
  priceCents: number;
  weightKg: number;
  warehouse: string;
}

export interface CartLine {
  item: Item;
  qty: number;
}

export class Cart {
  private lines: CartLine[] = [];

  add(item: Item, qty = 1): void {
    this.lines.push({ item, qty });
  }

  subtotalCents(): number {
    return this.lines.reduce((sum, { item, qty }) => sum + item.priceCents * qty, 0);
  }

  weightKg(): number {
    return this.lines.reduce((sum, { item, qty }) => sum + item.weightKg * qty, 0);
  }

  /** Each warehouse sends its own parcel. */
  parcels(): Map<string, CartLine[]> {
    const byWarehouse = new Map<string, CartLine[]>();
    for (const line of this.lines) {
      const parcel = byWarehouse.get(line.item.warehouse) ?? [];
      parcel.push(line);
      byWarehouse.set(line.item.warehouse, parcel);
    }
    return byWarehouse;
  }
}
