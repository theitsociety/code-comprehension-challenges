/** Simulates storefront traffic for a few seconds and prints what customers see. */

import { LRUCache } from './cache.ts';
import { CatalogService } from './catalog.ts';
import { ProductDB } from './db.ts';
import { categoryPage, cheapest } from './pages.ts';

function main(): void {
  let now = 0; // a fake clock, in seconds
  const db = new ProductDB();
  const cache = new LRUCache(10, 30, () => now);
  const catalog = new CatalogService(db, cache);

  for (let visit = 1; visit <= 3; visit++) {
    now += 5;
    console.log(`visit ${visit}: peripherals -> ${categoryPage(catalog, 'peripherals').join(', ')}`);
  }
  console.log(`visit 4: audio -> ${categoryPage(catalog, 'audio').join(', ')}`);
  console.log(`cheapest peripheral: ${cheapest(catalog, 'peripherals')}`);

  console.log(`\nDB queries: ${db.queries}   cache hits: ${cache.hits}   misses: ${cache.misses}`);
}

main();
