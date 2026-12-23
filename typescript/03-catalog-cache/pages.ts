/** Builds what the storefront shows. Marketing pins a featured product to the top of some category pages. */

import type { CatalogService } from './catalog.ts';

const FEATURED = new Map([['peripherals', 'MN-1']]); // category -> sku to pin on top

export function categoryPage(catalog: CatalogService, category: string): string[] {
  const products = catalog.listCategory(category);
  const featuredSku = FEATURED.get(category);
  if (featuredSku) {
    products.unshift(catalog.product(featuredSku));
  }
  return products.map((p) => `${p.name} ($${p.price.toFixed(0)})`);
}

export function cheapest(catalog: CatalogService, category: string): string {
  const products = catalog.listCategory(category);
  return products.reduce((best, p) => (p.price < best.price ? p : best)).name;
}
