"""A customer's cart: products and quantities, plus an optional coupon code."""

from catalog import CATALOG, Product


class Cart:
    def __init__(self) -> None:
        self._quantities: dict[str, int] = {}
        self.coupon: str | None = None

    def add(self, sku: str, qty: int = 1) -> None:
        if sku not in CATALOG:
            raise KeyError(f"unknown product {sku}")
        self._quantities[sku] = self._quantities.get(sku, 0) + qty

    def set_quantity(self, sku: str, qty: int) -> None:
        if qty <= 0:
            self._quantities.pop(sku, None)
        else:
            self._quantities[sku] = qty

    def lines(self) -> list[tuple[Product, int]]:
        return [(CATALOG[sku], qty) for sku, qty in self._quantities.items()]

    def subtotal_cents(self) -> int:
        return sum(product.price_cents * qty for product, qty in self.lines())
