/** Read side of the shop: product listings, cached in front of the database. */

import type { LRUCache } from './cache.ts';
import type { Product, ProductDB } from './db.ts';

export class CatalogService {
  private db: ProductDB;
  private cache: LRUCache;

  constructor(db: ProductDB, cache: LRUCache) {
    this.db = db;
    this.cache = cache;
  }

  listCategory(category: string): Product[] {
    const key = `category:${category}`;
    const cached = this.cache.get<Product[]>(key);
    if (cached) {
      return cached;
    }
    const products = this.db.byCategory(category);
    this.cache.put(key, products);
    return products;
  }

  product(sku: string): Product {
    const key = `sku:${sku}`;
    const cached = this.cache.get<Product>(key);
    if (cached) {
      return cached;
    }
    const product = this.db.bySku(sku);
    this.cache.put(key, product);
    return product;
  }
}
