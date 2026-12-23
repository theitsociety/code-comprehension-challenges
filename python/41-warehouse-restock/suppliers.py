"""Suppliers and their delivery terms."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Supplier:
    name: str
    lead_time: int  # weeks from placing an order to delivery
    min_order: int  # units per order, at least
    pack_size: int  # we can only order whole packs


SUPPLIERS = {
    "shentech": Supplier("ShenTech", lead_time=3, min_order=100, pack_size=50),
    "printco": Supplier("PrintCo", lead_time=1, min_order=24, pack_size=12),
    "boxland": Supplier("Boxland", lead_time=2, min_order=200, pack_size=100),
}
