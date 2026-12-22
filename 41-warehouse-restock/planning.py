"""Reorder rules.

Reorder point = what we'll sell while waiting for a delivery, plus safety stock.
When stock (on hand + on order) drops to it, we order enough to get back up to
the reorder point plus two more weeks of demand.
"""

import math

from inventory import Item
from suppliers import Supplier

REVIEW_DAYS = 14


def reorder_point(item: Item, supplier: Supplier) -> int:
    demand_while_waiting = item.daily_demand * supplier.lead_time
    return math.ceil(demand_while_waiting + item.safety_stock)


def order_up_to(item: Item, supplier: Supplier) -> int:
    return reorder_point(item, supplier) + math.ceil(item.daily_demand * REVIEW_DAYS)


def order_quantity(item: Item, supplier: Supplier, position: int) -> int:
    """Units to order for a stock position, or 0 if we don't need to order yet."""
    if position > reorder_point(item, supplier):
        return 0
    wanted = max(order_up_to(item, supplier) - position, supplier.min_order)
    packs = math.ceil(wanted / supplier.pack_size)
    return packs * supplier.pack_size
