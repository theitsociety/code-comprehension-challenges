/** A pretend product database. Every query is slow and counted, so caching matters. */

export interface Product {
  readonly sku: string;
  readonly name: string;
  readonly category: string;
  readonly price: number;
}

const ROWS: Product[] = [
  { sku: 'KB-1', name: 'Mechanical keyboard', category: 'peripherals', price: 89 },
  { sku: 'MS-1', name: 'Wireless mouse', category: 'peripherals', price: 29 },
  { sku: 'HS-1', name: 'Headset', category: 'audio', price: 59 },
  { sku: 'SP-1', name: 'Desk speakers', category: 'audio', price: 45 },
  { sku: 'MN-1', name: '27in monitor', category: 'displays', price: 249 },
];

export class ProductDB {
  queries = 0;

  byCategory(category: string): Product[] {
    this.queries += 1;
    return ROWS.filter((p) => p.category === category);
  }

  bySku(sku: string): Product {
    this.queries += 1;
    const product = ROWS.find((p) => p.sku === sku);
    if (!product) {
      throw new Error(`no product ${sku}`);
    }
    return product;
  }
}
