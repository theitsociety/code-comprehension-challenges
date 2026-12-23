# 03 · Catalog cache — TypeScript · Medium

**Pitch:** The read side of a small shop: product listings from a slow database, with an LRU + TTL cache in front.

## Question plan

1. **Orientation** (standard 30-second tour).
2. **Data model.** "What exactly does the cache store for `category:peripherals`? What's inside an entry?"
   - Follow-up: "Every field of `Product` is `readonly`. What does that protect, and what doesn't it protect?"
3. **Cache behaviour.** "Walk me through `LRUCache.get`: when is an entry a miss, and what does `moveToEnd` do?"
4. **Bug.** "Look at the output of visits 1–3. What's wrong, and where does it come from?"
5. **Fix.** "Where would you fix it, and why there?"
6. **Tests.** "`cache.test.ts` passes. Why can't it catch this one?"

## Answer key

1. `main` builds a `ProductDB`, an `LRUCache` (10 entries, TTL 30 s, a fake clock: `() => now`) and a `CatalogService(db, cache)`; each visit calls `categoryPage` (pages.ts) → `CatalogService.listCategory` (cache-aside: `get`, else `byCategory` + `put`) and `CatalogService.product` for the featured sku. The core is `CatalogService` + `LRUCache`; `pages.ts` is a consumer.
2. Entry: key → `{ expiresAt, value }` in a `Map`; for a category the value is **the same array object** the DB returned, not a copy. `readonly` fields stop code from assigning to a product's fields (`product.price = 1` is a compile error; there is no check at run time), but the **array holding the products is mutable** and shared: its type is `Product[]`, so `push` and `unshift` are allowed.
3. Missing key → miss; expired (now ≥ `expiresAt`) → deleted, miss; otherwise `moveToEnd` deletes the key and sets it again. A `Map` keeps insertion order, so the key is now last = most recently used, and `put` evicts the first key = the least recently used. TTL 30 s > the 15 s of visits, so no expiry here.
4. **Bug:** `categoryPage` in pages.ts does `products.unshift(...)` on the array returned by `listCategory`. That array **is the cached object** (on a hit, and on the first visit too: the same array was just passed to `put`), so every visit pins another monitor into the cache: 1, then 2, then 3 copies. `cheapest` reads the same polluted array (its answer is still right only because the monitor isn't the cheapest). DB queries stay at 3, so it looks like the cache is working. The cache code itself is correct.
5. **Accepted fixes:**
   - Best: the catalog doesn't hand out the cached array. `CatalogService.listCategory` returns a copy on both paths (`[...cached]` and `[...products]`; copying only on a hit still lets the first visit pollute the cache). This protects every caller (encapsulation).
   - Also good: return `readonly Product[]` from `listCategory`, so the compiler rejects `unshift` in `categoryPage`, which then has to build a new array.
   - Also fine: `categoryPage` builds a new array (`[featured, ...products]`) instead of mutating. Strong candidates say this alone fixes one caller, but the next caller that mutates breaks it again, so they'd do both or explain the trade-off.
   - Side effect to ask about: copying costs a little per call; with `readonly Product[]` there's no copying in the catalog at all, but it's only checked at compile time.
6. The tests only use numbers as values and never mutate what `get` returns. Add a test: get an array through `listCategory`, mutate it, ask again → it should be unchanged (or a `categoryPage` test: render twice, same output).

## Hints

- Q2 → H1: "What does `byCategory` return, and what gets passed to `put`?" H2: "Is it a copy or the same object?"
- Q4 → H1: "Which code changes an array after it comes back from the catalog?" H2: "Look at `categoryPage` in `pages.ts`, the line with `unshift`."

## Common mistakes

- Blaming the LRU/TTL logic or `moveToEnd`.
- Saying "`readonly` means it's immutable" without noticing the array.
- Fixing only by lowering the TTL.
