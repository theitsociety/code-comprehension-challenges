"""Simulates storefront traffic for a few seconds and prints what customers see."""

from cache import LRUCache
from catalog import CatalogService
from db import ProductDB
from pages import category_page, cheapest


class FakeClock:
    def __init__(self):
        self.now = 0.0

    def __call__(self) -> float:
        return self.now


def main() -> None:
    clock = FakeClock()
    db = ProductDB()
    catalog = CatalogService(db, LRUCache(max_entries=10, ttl_seconds=30, clock=clock))

    for visit in range(1, 4):
        clock.now += 5
        print(f"visit {visit}: peripherals -> {category_page(catalog, 'peripherals')}")
    print(f"visit 4: audio -> {category_page(catalog, 'audio')}")
    print(f"cheapest peripheral: {cheapest(catalog, 'peripherals')}")

    print(f"\nDB queries: {db.queries}   cache hits: {catalog._cache.hits}   misses: {catalog._cache.misses}")


if __name__ == "__main__":
    main()
