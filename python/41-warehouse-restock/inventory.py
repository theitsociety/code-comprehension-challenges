"""Items in the warehouse."""

from dataclasses import dataclass


@dataclass
class Item:
    sku: str
    on_hand: int
    daily_demand: float  # average units sold per day, last 4 weeks
    safety_stock: int    # buffer for demand spikes and late deliveries
    supplier: str        # key in suppliers.SUPPLIERS

    def days_of_cover(self) -> float:
        """How many days the stock on hand lasts at the current demand."""
        return self.on_hand / self.daily_demand if self.daily_demand else float("inf")


def load_items() -> list[Item]:
    return [
        Item("usb-c-cable", on_hand=140, daily_demand=12, safety_stock=30, supplier="shentech"),
        Item("label-roll", on_hand=40, daily_demand=5, safety_stock=10, supplier="printco"),
        Item("packing-tape", on_hand=8, daily_demand=4, safety_stock=10, supplier="printco"),
        Item("box-medium", on_hand=900, daily_demand=30, safety_stock=100, supplier="boxland"),
        Item("power-bank", on_hand=60, daily_demand=6, safety_stock=20, supplier="shentech"),
    ]
