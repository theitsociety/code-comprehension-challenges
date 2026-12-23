/** A customer's cart: products and quantities, plus an optional coupon code. */

import { CATALOG, type Product } from './catalog.ts';

export interface CartLine {
  product: Product;
  qty: number;
}

export class Cart {
  private quantities = new Map<string, number>();
  coupon?: string;

  add(sku: string, qty = 1): void {
    if (!Object.hasOwn(CATALOG, sku)) {
      throw new Error(`unknown product ${sku}`);
    }
    this.quantities.set(sku, (this.quantities.get(sku) ?? 0) + qty);
  }

  setQuantity(sku: string, qty: number): void {
    if (qty <= 0) {
      this.quantities.delete(sku);
    } else {
      this.quantities.set(sku, qty);
    }
  }

  lines(): CartLine[] {
    return [...this.quantities].map(([sku, qty]) => ({ product: CATALOG[sku], qty }));
  }

  subtotalCents(): number {
    return this.lines().reduce((sum, { product, qty }) => sum + product.priceCents * qty, 0);
  }
}
