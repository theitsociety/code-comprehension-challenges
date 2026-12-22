"""Purchase orders: the ones already open, and the nightly run that raises new ones."""

import itertools
from dataclasses import dataclass

from inventory import Item
from planning import order_quantity
from suppliers import SUPPLIERS


@dataclass(frozen=True)
class PurchaseOrder:
    number: str
    supplier: str
    sku: str
    quantity: int


class PurchaseOrderBook:
    def __init__(self, open_orders: list[PurchaseOrder]) -> None:
        self.open_orders = list(open_orders)
        self._numbers = itertools.count(len(open_orders) + 1)

    def on_order(self, sku: str) -> int:
        return sum(po.quantity for po in self.open_orders if po.sku == sku)

    def position(self, item: Item) -> int:
        return item.on_hand + self.on_order(item.sku)

    def nightly_run(self, items: list[Item]) -> list[PurchaseOrder]:
        raised = []
        for item in items:
            quantity = order_quantity(item, SUPPLIERS[item.supplier], self.position(item))
            if quantity:
                po = PurchaseOrder(f"PO-{next(self._numbers):04}", item.supplier, item.sku, quantity)
                self.open_orders.append(po)
                raised.append(po)
        return raised
