"""Warehouse stock. Units are either free to sell or reserved for an order that hasn't shipped yet."""


class OutOfStock(Exception):
    pass


class Inventory:
    def __init__(self, stock: dict[str, int]):
        self._on_hand = dict(stock)               # physically in the warehouse
        self._reserved = {sku: 0 for sku in stock}  # promised to pending orders

    def available(self, sku: str) -> int:
        return self._on_hand[sku] - self._reserved[sku]

    def reserve(self, sku: str, qty: int) -> None:
        if self.available(sku) < qty:
            raise OutOfStock(f"{sku}: wanted {qty}, only {self.available(sku)} available")
        self._reserved[sku] += qty

    def release(self, sku: str, qty: int) -> None:
        """Gives reserved units back (the order will not ship)."""
        self._reserved[sku] -= qty

    def commit(self, sku: str, qty: int) -> None:
        """The reserved units leave the warehouse."""
        self._reserved[sku] -= qty
        self._on_hand[sku] -= qty

    def snapshot(self) -> dict[str, tuple[int, int, int]]:
        return {sku: (self._on_hand[sku], self._reserved[sku], self.available(sku)) for sku in self._on_hand}
