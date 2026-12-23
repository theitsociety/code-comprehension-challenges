# 03 · Catalog cache — Python · Medium

**Pitch:** The read side of a small shop: product listings from a slow database, with an LRU + TTL cache in front.

## Question plan

1. **Orientation** (standard 30-second tour).
2. **Data model.** "What exactly does the cache store for `category:peripherals`? What's inside an entry?"
   - Follow-up: "`Product` is a frozen dataclass. What does that protect, and what doesn't it protect?"
3. **Cache behaviour.** "Walk me through `LRUCache.get`: when is an entry a miss, and what does `move_to_end` do?"
4. **Bug.** "Look at the output of visits 1–3. What's wrong, and where does it come from?"
5. **Fix.** "Where would you fix it, and why there?"
6. **Tests.** "`test_cache.py` passes. Why can't it catch this one?"

## Answer key

1. `main` builds `ProductDB`, `LRUCache(10, ttl 30s, FakeClock)`, `CatalogService(db, cache)`; each visit calls `pages.category_page` → `CatalogService.list_category` (cache-aside: `get`, else `db.by_category` + `put`) and `CatalogService.product` for the featured sku. The core is `CatalogService` + `LRUCache`; `pages` is a consumer.
2. Entry: `key -> (expires_at, value)` in an `OrderedDict`; for a category the value is **the same `list` object** the DB returned. `frozen=True` makes each `Product` immutable, but the **list holding them is mutable** and shared.
3. Missing key → miss; expired (`now >= expires_at`) → deleted, miss; otherwise `move_to_end` marks it most recently used, so `popitem(last=False)` in `put` evicts the least recently used. TTL 30 s > the 15 s of visits, so no expiry here.
4. **Bug:** `pages.category_page` does `products.insert(0, featured)` on the list returned by `list_category`. On a hit that list **is the cached object**, so every visit pins another monitor into the cache: 1, then 2, then 3 copies. `cheapest` reads the same polluted list. DB queries stay at 3, so it looks like the cache is working. The cache code itself is correct.
5. **Accepted fixes:**
   - Best: the cache layer doesn't hand out its internal object. `CatalogService.list_category` returns a copy on **both** paths (`list(cached)` on a hit, `list(products)` on a miss) or stores/returns a tuple (then `category_page` must build a new list too: `insert` on a tuple raises `AttributeError`). This protects every caller (encapsulation). A copy only on a hit is not enough: the first visit gets the very list that was just put in the cache.
   - Also fine: `pages` builds a new list (`[featured, *products]`) instead of mutating. Strong candidates say this fixes one caller, but the next caller that mutates breaks it again, so they'd do both or explain the trade-off.
   - Side effect to ask about: copying costs a little per hit; with tuples there's no copying at all.
6. The tests only use ints as values and never mutate what `get` returns. Add a test: get a list through `CatalogService.list_category`, mutate it, ask again → it should be unchanged (or a `category_page` test: render twice, same output). The same test directly on `LRUCache.get` would still fail after the fix, because the copy is made in the catalog.

## Hints

- Q2 → H1: "What does `db.by_category` return, and what gets passed to `put`?" H2: "Is it a copy or the same object?"
- Q4 → H1: "Which code changes a list after it comes back from the catalog?" H2: "Look at `pages.category_page`, line with `insert`."

## Common mistakes

- Blaming the LRU/TTL logic or `move_to_end`.
- Saying "frozen dataclass means it's immutable" without noticing the list.
- Fixing only by lowering the TTL.
