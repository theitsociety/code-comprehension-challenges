/** The products the shop sells. Prices are stored in cents to avoid floating-point rounding. */

export interface Product {
  readonly sku: string;
  readonly name: string;
  readonly priceCents: number;
}

const PRODUCTS: Product[] = [
  { sku: 'MUG-01', name: 'Coffee mug', priceCents: 1250 },
  { sku: 'TEE-M', name: 'T-shirt (M)', priceCents: 1999 },
  { sku: 'BAG-01', name: 'Tote bag', priceCents: 1450 },
  { sku: 'NB-A5', name: 'Notebook A5', priceCents: 650 },
];

export const CATALOG: Record<string, Product> = Object.fromEntries(PRODUCTS.map((p) => [p.sku, p]));

export function money(cents: number): string {
  return (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
