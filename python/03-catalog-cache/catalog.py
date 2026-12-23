"""Read side of the shop: product listings, cached in front of the database."""

from cache import LRUCache
from db import Product, ProductDB


class CatalogService:
    def __init__(self, db: ProductDB, cache: LRUCache):
        self._db = db
        self._cache = cache

    def list_category(self, category: str) -> list[Product]:
        key = f"category:{category}"
        cached = self._cache.get(key)
        if cached is not None:
            return cached
        products = self._db.by_category(category)
        self._cache.put(key, products)
        return products

    def product(self, sku: str) -> Product:
        key = f"sku:{sku}"
        cached = self._cache.get(key)
        if cached is not None:
            return cached
        product = self._db.by_sku(sku)
        self._cache.put(key, product)
        return product
