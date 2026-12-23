"""Order lifecycle: PENDING -> SHIPPED, or PENDING -> CANCELLED."""

import itertools
from dataclasses import dataclass

import audit
from inventory import Inventory, OutOfStock
from pricing import order_total

_ids = itertools.count(1)


@dataclass
class Order:
    id: str
    lines: dict[str, int]
    total: float
    status: str = "PENDING"


class OrderService:
    def __init__(self, inventory: Inventory):
        self.inventory = inventory
        self.orders: dict[str, Order] = {}

    def place(self, lines: dict[str, int]) -> Order:
        reserved: list[tuple[str, int]] = []
        try:
            for sku, qty in lines.items():
                self.inventory.reserve(sku, qty)
                reserved.append((sku, qty))
        except OutOfStock:
            # Roll back the lines we already reserved, then let the caller know.
            for sku, qty in reserved:
                self.inventory.release(sku, qty)
            raise
        order = Order(id=f"A{next(_ids):03}", lines=dict(lines), total=order_total(lines))
        self.orders[order.id] = order
        audit.record(order.id, f"placed {lines} total ${order.total}")
        return order

    def ship(self, order_id: str) -> None:
        order = self.orders[order_id]
        if order.status != "PENDING":
            raise ValueError(f"{order_id} is {order.status}, can't ship")
        for sku, qty in order.lines.items():
            self.inventory.commit(sku, qty)
        order.status = "SHIPPED"
        audit.record(order_id, "shipped")

    def cancel(self, order_id: str) -> None:
        order = self.orders[order_id]
        for sku, qty in order.lines.items():
            self.inventory.release(sku, qty)
        order.status = "CANCELLED"
        audit.record(order_id, "cancelled")
