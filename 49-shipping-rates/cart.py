"""A shopping cart. Prices are kept in cents to avoid float rounding."""

from dataclasses import dataclass, field


@dataclass
class Item:
    name: str
    price_cents: int
    weight_kg: float
    warehouse: str


@dataclass
class Cart:
    items: list[tuple[Item, int]] = field(default_factory=list)

    def add(self, item: Item, qty: int = 1) -> None:
        self.items.append((item, qty))

    def subtotal_cents(self) -> int:
        return sum(item.price_cents * qty for item, qty in self.items)

    def weight_kg(self) -> float:
        return sum(item.weight_kg * qty for item, qty in self.items)

    def parcels(self) -> dict[str, list[tuple[Item, int]]]:
        """Each warehouse sends its own parcel."""
        by_warehouse: dict[str, list[tuple[Item, int]]] = {}
        for item, qty in self.items:
            by_warehouse.setdefault(item.warehouse, []).append((item, qty))
        return by_warehouse
