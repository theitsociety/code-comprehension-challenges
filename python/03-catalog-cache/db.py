"""A pretend product database. Every query is slow and counted, so caching matters."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Product:
    sku: str
    name: str
    category: str
    price: float


_ROWS = [
    Product("KB-1", "Mechanical keyboard", "peripherals", 89.0),
    Product("MS-1", "Wireless mouse", "peripherals", 29.0),
    Product("HS-1", "Headset", "audio", 59.0),
    Product("SP-1", "Desk speakers", "audio", 45.0),
    Product("MN-1", "27in monitor", "displays", 249.0),
]


class ProductDB:
    def __init__(self):
        self.queries = 0

    def by_category(self, category: str) -> list[Product]:
        self.queries += 1
        return [p for p in _ROWS if p.category == category]

    def by_sku(self, sku: str) -> Product:
        self.queries += 1
        return next(p for p in _ROWS if p.sku == sku)
