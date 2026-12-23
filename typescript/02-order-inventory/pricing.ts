/** Prices an order: catalog price, bulk discount per line, then sales tax. */

const CATALOG: Record<string, number> = { keyboard: 49, mouse: 19.5, monitor: 189 };
const BULK_QTY = 10; // buying this many of one item...
const BULK_DISCOUNT = 0.1; // ...takes 10% off that line
const TAX_RATE = 0.0825;

function lineTotal(sku: string, qty: number): number {
  const total = CATALOG[sku] * qty;
  return qty >= BULK_QTY ? total * (1 - BULK_DISCOUNT) : total;
}

export function orderTotal(lines: Record<string, number>): number {
  const subtotal = Object.entries(lines).reduce((sum, [sku, qty]) => sum + lineTotal(sku, qty), 0);
  return Number((subtotal * (1 + TAX_RATE)).toFixed(2));
}
